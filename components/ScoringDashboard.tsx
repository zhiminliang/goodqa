
import React, { useState, useRef } from 'react';
import { Criterion, Category, RoleLevel, Attachment } from '../types';

interface ScoringDashboardProps {
  criteria: Criterion[];
  role: RoleLevel;
  scores: Record<string, number>;
  attachments: Attachment[];
  onAttachmentAdd: (attachment: Attachment) => void;
  onAttachmentRemove: (id: string) => void;
  onChange: (id: string, value: number) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const ScoringDashboard: React.FC<ScoringDashboardProps> = ({
  criteria,
  role,
  scores,
  attachments,
  onAttachmentAdd,
  onAttachmentRemove,
  onChange,
  onSubmit,
  isSubmitting
}) => {
  const [activeTab, setActiveTab] = useState<Category>(Category.KPI);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = [Category.KPI, Category.CPI, Category.BONUS, Category.PENALTY];
  const filtered = criteria.filter(c => c.category === activeTab);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        onAttachmentAdd({
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          size: file.size,
          type: file.type,
          data: base64
        });
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="max-w-5xl mx-auto pb-32">
      <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">绩效评分表</h2>
          <p className="text-slate-500">当前职级: <span className="text-indigo-600 font-bold">{role}</span></p>
        </div>
        <div className="flex flex-wrap gap-2 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === cat 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 mb-12">
        {filtered.length > 0 ? filtered.map(c => (
          <div key={c.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:border-indigo-200 transition-all group">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-bold text-slate-800 text-lg">{c.title}</h4>
                  {c.category === Category.KPI && (
                    <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-bold uppercase">权重: {c.weight}</span>
                  )}
                </div>
                <p className="text-slate-500 text-sm leading-relaxed">{c.description}</p>
              </div>

              <div className="flex items-center gap-4 min-w-[300px]">
                {c.category === Category.BONUS || c.category === Category.PENALTY ? (
                  <div className="flex items-center gap-3 w-full">
                     <span className="text-sm font-bold text-slate-400 shrink-0">数值:</span>
                     <input 
                        type="number" 
                        value={scores[c.id] || 0}
                        onChange={(e) => onChange(c.id, Number(e.target.value))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-indigo-600 font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                     />
                  </div>
                ) : (
                  <>
                    <input
                      type="range"
                      min="0"
                      max={c.maxScore}
                      step="0.5"
                      value={scores[c.id] || 0}
                      onChange={(e) => onChange(c.id, parseFloat(e.target.value))}
                      className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-700 font-black text-xl shrink-0">
                      {scores[c.id] || 0}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
            <p className="text-slate-400 font-medium">该职级在此维度下无特定考核指标</p>
          </div>
        )}
      </div>

      {/* 佐证材料上传部分 */}
      <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm mb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-800">佐证材料 (数据收集与自评)</h3>
            <p className="text-sm text-slate-500 mt-1">请上传缺陷统计报告、用例文档或其他证明材料</p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-50 text-indigo-600 rounded-2xl font-bold hover:bg-indigo-100 transition-all active:scale-95"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            上传文件
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            multiple
            className="hidden"
          />
        </div>

        {attachments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {attachments.map((file) => (
              <div key={file.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl group hover:border-indigo-200 transition-all">
                <div className="flex items-center gap-4 overflow-hidden">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-slate-400 group-hover:text-indigo-500 transition-colors">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-slate-800 truncate text-sm">{file.name}</p>
                    <p className="text-xs text-slate-400 font-medium">{formatSize(file.size)}</p>
                  </div>
                </div>
                <button
                  onClick={() => onAttachmentRemove(file.id)}
                  className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-200 rounded-[32px] bg-slate-50/50">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-300 mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-slate-400 font-medium">暂无佐证材料，点击上方按钮上传</p>
          </div>
        )}
      </div>

      <div className="fixed bottom-8 left-0 right-0 px-6 z-40">
        <div className="max-w-5xl mx-auto bg-white/80 backdrop-blur-xl p-4 rounded-3xl border border-white shadow-2xl flex items-center justify-between">
           <div className="px-4">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">考核评分进度</p>
              <p className="text-xl font-black text-slate-800">评分中...</p>
           </div>
           <button
             onClick={onSubmit}
             disabled={isSubmitting}
             className="px-10 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white rounded-2xl font-black shadow-xl shadow-indigo-100 transition-all flex items-center gap-3"
           >
             {isSubmitting ? 'AI 深度分析报告生成中...' : '提交并生成最终报告'}
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6" />
             </svg>
           </button>
        </div>
      </div>
    </div>
  );
};

export default ScoringDashboard;
