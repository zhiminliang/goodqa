
import React, { useState } from 'react';

interface CriteriaInputProps {
  onAnalyze: (text: string) => void;
  isLoading: boolean;
}

const CriteriaInput: React.FC<CriteriaInputProps> = ({ onAnalyze, isLoading }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 50) {
      alert("请输入更完整的内容以获得准确分析（至少 50 个字符）。");
      return;
    }
    onAnalyze(text);
  };

  return (
    <div className="max-w-3xl mx-auto p-8 bg-white rounded-[40px] shadow-sm border border-slate-100">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">AI 系统生成器</h2>
          <p className="text-slate-500 font-medium">粘贴考核标准，我们将自动解析指标并永久保存到您的库中</p>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="relative">
          <textarea
            className="w-full h-80 p-6 text-slate-700 bg-slate-50 border border-slate-200 rounded-[32px] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all resize-none font-medium leading-relaxed"
            placeholder="例如：
# 测试人员考核标准 V5.0
1. 缺陷发现率 (30%)：计算有效缺陷占比...
2. 用例覆盖率 (20%)：确保需求覆盖达到 100%..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="absolute bottom-6 right-6 px-4 py-1.5 bg-white/80 backdrop-blur rounded-full text-xs font-bold text-slate-400 border border-slate-100">
            {text.length} 字符
          </div>
        </div>
        
        <button
          type="submit"
          disabled={isLoading || !text.trim()}
          className={`w-full py-5 px-8 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-3 shadow-xl ${
            isLoading || !text.trim()
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200 active:scale-[0.98]'
          }`}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-6 w-6 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              AI 正在深度解析文档并构建指标...
            </>
          ) : (
            <>
              开始解析并生成系统
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default CriteriaInput;
