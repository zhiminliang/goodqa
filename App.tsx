
import React, { useState, useMemo, useEffect } from 'react';
import { AppState, RoleLevel, AppraisalSchema, AssessmentResult, Category, Attachment } from './types';
import { parseAppraisalDocument, generateAppraisalReport } from './services/geminiService';
import CriteriaInput from './components/CriteriaInput';
import RoleSelector from './components/RoleSelector';
import ScoringDashboard from './components/ScoringDashboard';
import ResultView from './components/ResultView';

const STORAGE_KEY = 'ai_appraisal_systems';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INITIAL);
  const [savedSystems, setSavedSystems] = useState<AppraisalSchema[]>([]);
  const [schema, setSchema] = useState<AppraisalSchema | null>(null);
  const [selectedRole, setSelectedRole] = useState<RoleLevel | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [showCreator, setShowCreator] = useState(false);

  // Load systems from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setSavedSystems(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to load saved systems", e);
      }
    }
  }, []);

  // Save systems to localStorage when they change
  const saveSystemsToStorage = (systems: AppraisalSchema[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(systems));
    setSavedSystems(systems);
  };

  const handleInitialize = async (text: string) => {
    setLoading(true);
    try {
      const parsed = await parseAppraisalDocument(text);
      const updatedSystems = [parsed, ...savedSystems];
      saveSystemsToStorage(updatedSystems);
      setSchema(parsed);
      setShowCreator(false);
      setAppState(AppState.SELECT_ROLE);
    } catch (e) {
      alert("解析失败，请确保输入的内容包含完整的绩效考核标准。");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectExistingSystem = (existingSchema: AppraisalSchema) => {
    setSchema(existingSchema);
    setAppState(AppState.SELECT_ROLE);
  };

  const handleDeleteSystem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("确定要删除这个考核系统吗？")) {
      const filtered = savedSystems.filter(s => s.id !== id);
      saveSystemsToStorage(filtered);
    }
  };

  const handleRoleSelect = (role: RoleLevel) => {
    setSelectedRole(role);
    const initial: Record<string, number> = {};
    schema?.criteria.forEach(c => {
      if (!c.roles || c.roles.includes(role)) {
        initial[c.id] = c.category === Category.KPI || c.category === Category.CPI ? 5 : 0;
      }
    });
    setScores(initial);
    setAppState(AppState.SCORING);
  };

  const currentCriteria = useMemo(() => {
    if (!schema || !selectedRole) return [];
    return schema.criteria.filter(c => !c.roles || c.roles.includes(selectedRole));
  }, [schema, selectedRole]);

  const calculateFinal = () => {
    if (!schema || !selectedRole) return null;
    
    let kpi = 0;
    let cpi = 0;
    let bonus = 0;
    let penalty = 0;

    currentCriteria.forEach(c => {
      const val = scores[c.id] || 0;
      const weighted = (val / (c.maxScore || 10)) * c.weight;
      
      if (c.category === Category.KPI) kpi += weighted;
      else if (c.category === Category.CPI) cpi += weighted;
      else if (c.category === Category.BONUS) bonus += val;
      else if (c.category === Category.PENALTY) penalty += val;
    });

    const total = Math.min(100, Math.max(0, kpi + cpi + bonus - penalty));
    const gradeRule = [...schema.gradeRules]
      .sort((a, b) => b.minScore - a.minScore)
      .find(r => total >= r.minScore) || schema.gradeRules[schema.gradeRules.length - 1];

    return {
      score: Math.round(total),
      grade: gradeRule?.grade || 'D',
      kpiScore: Math.round(kpi),
      cpiScore: Math.round(cpi),
      bonusScore: Math.round(bonus),
      penaltyScore: Math.round(penalty)
    };
  };

  const handleSubmit = async () => {
    setLoading(true);
    const summary = calculateFinal();
    try {
      if (schema && selectedRole && summary) {
        const attachmentNames = attachments.map(a => a.name);
        const fullReport = await generateAppraisalReport(schema, selectedRole, scores, summary, attachmentNames);
        setResult(fullReport);
        setAppState(AppState.RESULT);
      }
    } catch (e) {
      alert("生成报告失败");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setAppState(AppState.INITIAL);
    setSchema(null);
    setSelectedRole(null);
    setScores({});
    setAttachments([]);
    setResult(null);
    setShowCreator(false);
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900">
      <header className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-slate-200 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={handleReset}>
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xl shadow-indigo-100">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-lg leading-none text-slate-800">QA绩效考核系统</h1>
              <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-semibold">Performance Management V5.0</p>
            </div>
          </div>
          {appState !== AppState.INITIAL && (
            <button onClick={handleReset} className="text-sm font-medium text-slate-400 hover:text-indigo-600 transition-colors">回到主页</button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {appState === AppState.INITIAL && (
          <div className="space-y-12">
            {!showCreator ? (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-black text-slate-800">已保存的考核系统</h2>
                  <button 
                    onClick={() => setShowCreator(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                    </svg>
                    创建新系统
                  </button>
                </div>

                {savedSystems.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {savedSystems.map((sys) => (
                      <div 
                        key={sys.id} 
                        onClick={() => handleSelectExistingSystem(sys)}
                        className="group bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:border-indigo-500 hover:shadow-xl transition-all cursor-pointer relative"
                      >
                        <button 
                          onClick={(e) => handleDeleteSystem(sys.id, e)}
                          className="absolute top-4 right-4 p-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                        <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <h3 className="text-xl font-black text-slate-800 mb-1">{sys.name}</h3>
                        <p className="text-sm text-slate-400 font-bold mb-4">版本: {sys.version}</p>
                        <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                           <span className="text-xs text-slate-400">包含 {sys.criteria.length} 项指标</span>
                           <span className="text-indigo-600 text-sm font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                             立即进入
                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                             </svg>
                           </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-24 bg-white rounded-[48px] border-2 border-dashed border-slate-200">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">暂无已保存的系统</h3>
                    <p className="text-slate-500 mb-8 max-w-sm mx-auto">粘贴公司绩效考核需求文档，AI 将自动为您生成评分系统并持久保存。</p>
                    <button 
                      onClick={() => setShowCreator(true)}
                      className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                    >
                      立即创建第一个系统
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="animate-in fade-in zoom-in-95 duration-500">
                <div className="flex items-center gap-4 mb-8">
                  <button 
                    onClick={() => setShowCreator(false)}
                    className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-500 hover:text-indigo-600 transition-all"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <h2 className="text-2xl font-black text-slate-800">创建新的评分系统</h2>
                </div>
                <CriteriaInput onAnalyze={handleInitialize} isLoading={loading} />
              </div>
            )}
          </div>
        )}

        {appState === AppState.SELECT_ROLE && <RoleSelector onSelect={handleRoleSelect} />}
        {appState === AppState.SCORING && (
          <ScoringDashboard 
            criteria={currentCriteria} 
            role={selectedRole!}
            scores={scores} 
            attachments={attachments}
            onAttachmentAdd={(a) => setAttachments(prev => [...prev, a])}
            onAttachmentRemove={(id) => setAttachments(prev => prev.filter(a => a.id !== id))}
            onChange={(id, v) => setScores(s => ({...s, [id]: v}))}
            onSubmit={handleSubmit}
            isSubmitting={loading}
          />
        )}
        {appState === AppState.RESULT && result && (
          <ResultView 
            criteria={currentCriteria} 
            scores={scores} 
            result={result} 
            role={selectedRole!}
            onReset={handleReset} 
          />
        )}
      </main>
    </div>
  );
};

export default App;
