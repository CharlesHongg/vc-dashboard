import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

export default function StatCard({ title, value, icon, trend }) {
  const isPositive = trend.startsWith('+');
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-sm hover:shadow-md hover:border-slate-700 transition-all">
      <div className="flex items-center justify-between mb-4">
        <div className="rounded-xl bg-slate-800 p-2.5">{icon}</div>
        <div className={cn(
          "px-2 py-0.5 rounded-lg text-xs font-bold",
          isPositive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
        )}>
          {trend}
        </div>
      </div>
      <div>
        <h4 className="text-sm font-medium text-slate-400">{title}</h4>
        <div className="mt-1 text-2xl font-bold text-white tracking-tight">{value}</div>
      </div>
    </div>
  );
}
