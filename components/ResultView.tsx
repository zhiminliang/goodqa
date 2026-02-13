
import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, PolarRadiusAxis } from 'recharts';
import { Criterion, AssessmentResult, Category, RoleLevel } from '../types';

interface ResultViewProps {
  criteria: Criterion[];
  scores: Record<string, number>;
  result: AssessmentResult;
  role: RoleLevel;
  onReset: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ criteria, scores, result, role, onReset }) => {
  const chartData = criteria
    .filter(c => c.category === Category.KPI)
    .map(c => ({
      subject: c.title,
      A: (scores[c.id] || 0) / (c.maxScore || 10) * 10,
      fullMark: 10
    }));

  const getGradeStyles = (grade: string) => {
    switch (grade) {
      case 'S': return 'from-amber-400 to-orange-500 text-white shadow-orange-200';
      case 'A': return 'from-indigo-500 to-blue-600 text-white shadow-indigo-200';
      case 'B': return 'from-emerald-400 to-teal-500 text-white shadow-emerald-200';
      case 'C': return 'from-slate-400 to-slate-500 text-white shadow-slate-200';
      default: return 'from-rose-500 to-red-600 text-white shadow-rose-200';
    }
  };

  const getSalaryImpact = (grade: string) => {
    switch (grade) {
        case 'S': return '绩效工资发放 150%，且具备优先晋升权';
        case 'A': return '绩效工资发放 120%，建议薪资上调 5%-10%';
        case 'B': return '按 100% 正常发放，维持现状';
        case 'C': return '发放 60%，需进入 3 个月限期改进期';
        default: return '不予发放，面临解除合同或降职风险';
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Score Badge */}
        <div className="bg-white rounded-[40px] p-10 border border-slate-100 shadow-xl flex flex-col items-center justify-center text-center">
          <h3 className="text-slate-400 font-bold uppercase tracking-widest text-sm mb-6">最终考评等级</h3>
          <div className={`w-40 h-40 rounded-full bg-gradient-to-br ${getGradeStyles(result.grade)} flex items-center justify-center text-8xl font-black shadow-2xl mb-8 border-8 border-white`}>
            {result.grade}
          </div>
          <div className="space-y-1">
            <p className="text-4xl font-black text-slate-800">{result.score}<span className="text-xl text-slate-400">/100</span></p>
            <p className="text-slate-500 font-medium">{role} 综合得分</p>
          </div>
        </div>

        {/* Center: Breakdown */}
        <div className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-xl lg:col-span-2">
           <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
              {[
                { label: '核心指标', val: result.kpiScore, color: 'indigo' },
                { label: '辅助指标', val: result.cpiScore, color: 'emerald' },
                { label: '加分累计', val: result.bonusScore, color: 'amber' },
                { label: '扣分累计', val: result.penaltyScore, color: 'rose' }
              ].map(stat => (
                <div key={stat.label} className="text-center">
                  <p className="text-[10px] font-black uppercase text-slate-400 mb-1 tracking-tighter">{stat.label}</p>
                  <p className={`text-2xl font-black text-${stat.color}-600`}>{stat.val}</p>
                </div>
              ))}
           </div>
           
           <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748B', fontSize: 10, fontWeight: 700 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 10]} hide />
                  <Radar
                    name="绩效分布"
                    dataKey="A"
                    stroke="#4F46E5"
                    fill="#4F46E5"
                    fillOpacity={0.5}
                  />
                </RadarChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>

      {/*佐证材料显示*/}
      {result.attachments && result.attachments.length > 0 && (
        <div className="bg-white rounded-[40px] p-10 border border-slate-100 shadow-xl">
           <h3 className="text-slate-400 font-bold uppercase tracking-widest text-sm mb-6">已提交的佐证材料</h3>
           <div className="flex flex-wrap gap-4">
              {result.attachments.map((name, i) => (
                <div key={i} className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl">
                   <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                   </svg>
                   <span className="text-sm font-medium text-slate-700">{name}</span>
                </div>
              ))}
           </div>
        </div>
      )}

      {/* HR Actions */}
      <div className="bg-indigo-900 rounded-[40px] p-10 text-white shadow-2xl overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
        <h3 className="text-indigo-200 font-bold uppercase tracking-widest text-sm mb-4">薪酬与晋升联动应用 (V5.0 标准)</h3>
        <p className="text-2xl font-bold mb-6">应用措施：{getSalaryImpact(result.grade)}</p>
        <div className="h-1 w-full bg-indigo-800 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-400" style={{ width: `${result.score}%` }}></div>
        </div>
      </div>

      {/* AI Analysis */}
      <div className="bg-white rounded-[40px] p-10 border border-slate-100 shadow-xl">
        <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
            </div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">AI 职业发展深度分析报告</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-6">
                <h4 className="font-bold text-slate-400 uppercase tracking-widest text-xs">综合评价与反馈</h4>
                <div className="prose prose-slate max-w-none">
                  <p className="text-slate-600 leading-relaxed text-lg whitespace-pre-wrap">{result.feedback}</p>
                </div>
            </div>
            <div className="space-y-6">
                <h4 className="font-bold text-slate-400 uppercase tracking-widest text-xs">针对性成长建议</h4>
                <div className="space-y-4">
                    {result.recommendations.map((rec, i) => (
                        <div key={i} className="bg-slate-50 p-6 rounded-3xl border border-slate-100 relative group transition-all hover:border-indigo-200">
                            <span className="absolute -top-2 -left-2 w-8 h-8 bg-white border border-slate-200 rounded-xl flex items-center justify-center font-black text-indigo-600 shadow-sm">{i+1}</span>
                            <p className="text-slate-700 text-sm font-medium leading-relaxed">{rec}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>

      <div className="flex justify-center py-10">
        <button onClick={onReset} className="px-10 py-4 bg-slate-800 text-white font-bold rounded-2xl hover:bg-slate-900 transition-all shadow-xl active:scale-95">完成评估并返回首页</button>
      </div>
    </div>
  );
};

export default ResultView;
