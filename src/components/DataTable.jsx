import React from 'react';
import { Table as TableIcon } from 'lucide-react';

export default function DataTable({ filteredData }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <TableIcon size={20} className="text-slate-500" />
          Detailed Data
        </h3>
        <span className="text-sm font-medium text-slate-500">{filteredData.length} records</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead>
            <tr className="bg-slate-900/50 border-b border-slate-800 italic text-slate-400">
              <th className="px-6 py-4 font-semibold">Date</th>
              <th className="px-6 py-4 font-semibold">Product</th>
              <th className="px-6 py-4 font-semibold">Channel</th>
              <th className="px-6 py-4 font-semibold text-right">Orders</th>
              <th className="px-6 py-4 font-semibold text-right">Revenue</th>
              <th className="px-6 py-4 font-semibold text-right text-indigo-400 font-bold">Profit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filteredData.map((row, i) => (
              <tr key={i} className="hover:bg-slate-800/50 transition-colors">
                <td className="px-6 py-4 text-slate-400">{row.date}</td>
                <td className="px-6 py-4 font-medium text-white">{row.product}</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center rounded-full bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300 border border-slate-700">
                    {row.channel}
                  </span>
                </td>
                <td className="px-6 py-4 text-right tabular-nums text-slate-400">{row.orders}</td>
                <td className="px-6 py-4 text-right font-medium text-white">${row.revenue.toLocaleString()}</td>
                <td className="px-6 py-4 text-right font-bold text-indigo-400">
                  ${(row.revenue - row.cost).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
