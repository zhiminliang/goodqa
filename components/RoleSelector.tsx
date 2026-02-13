
import React from 'react';
import { RoleLevel } from '../types';

interface RoleSelectorProps {
  onSelect: (role: RoleLevel) => void;
}

const RoleSelector: React.FC<RoleSelectorProps> = ({ onSelect }) => {
  const roles = [
    { level: RoleLevel.JUNIOR, icon: '🌱', desc: '入职1年内，侧重基础执行力' },
    { level: RoleLevel.MIDDLE, icon: '🌿', desc: '1-3年经验，具备独立测试能力' },
    { level: RoleLevel.SENIOR, icon: '🌳', desc: '3年以上，具备专项测试与指导能力' },
    { level: RoleLevel.MANAGER, icon: '🏔️', desc: '统筹管理，侧重质量把控与团队建设' },
  ];

  return (
    <div className="max-w-4xl mx-auto text-center">
      <h2 className="text-3xl font-black text-slate-800 mb-2">请选择被考核人职级</h2>
      <p className="text-slate-500 mb-10 text-lg">系统将根据职级自动匹配考核指标与权重分配</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {roles.map((r) => (
          <button
            key={r.level}
            onClick={() => onSelect(r.level)}
            className="group bg-white p-8 rounded-3xl border-2 border-slate-100 hover:border-indigo-500 hover:shadow-2xl hover:shadow-indigo-100 transition-all text-left flex items-start gap-6"
          >
            <div className="text-4xl bg-slate-50 p-4 rounded-2xl group-hover:bg-indigo-50 transition-colors">
              {r.icon}
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 mb-1 group-hover:text-indigo-600 transition-colors">{r.level}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{r.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default RoleSelector;
