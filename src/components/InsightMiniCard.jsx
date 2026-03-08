import React from 'react';

export default function InsightMiniCard({ label, value, icon }) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-900/40 border border-slate-800 hover:border-slate-700 transition-colors group">
      <div className="p-2 rounded-lg bg-slate-800 group-hover:bg-slate-700 transition-colors">{icon}</div>
      <div>
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</div>
        <div className="text-sm font-semibold text-white">{value}</div>
      </div>
    </div>
  );
}
