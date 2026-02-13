
import React from 'react';
import { Criterion } from '../types';

interface ScoringSheetProps {
  criteria: Criterion[];
  scores: Record<string, number>;
  onScoreChange: (id: string, value: number) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const ScoringSheet: React.FC<ScoringSheetProps> = ({
  criteria,
  scores,
  onScoreChange,
  onSubmit,
  isSubmitting
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 mb-8">
        <h2 className="text-xl font-bold text-indigo-900 mb-2">评分环节</h2>
        <p className="text-indigo-700 text-sm">
          AI 已根据您提供的内容提取了以下 {criteria.length} 个评估维度。请根据实际情况，为每个维度打分（1-10分）。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {criteria.map((criterion) => (
          <div key={criterion.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-300 transition-colors">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-bold text-slate-800 text-lg">{criterion.title}</h3>
              <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded font-medium">
                权重: {criterion.weight}
              </span>
            </div>
            <p className="text-slate-500 text-sm mb-6 leading-relaxed">
              {criterion.description}
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">0</span>
                <span className="text-lg font-bold text-indigo-600">{scores[criterion.id] || 0}</span>
                <span className="text-xs font-semibold text-slate-400">10</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="1"
                value={scores[criterion.id] || 0}
                onChange={(e) => onScoreChange(criterion.id, parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-md border-t border-slate-200 z-50">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={onSubmit}
            disabled={isSubmitting}
            className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                正在生成深度报告...
              </>
            ) : (
              '生成评估报告'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScoringSheet;
