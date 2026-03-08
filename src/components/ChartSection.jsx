import React from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import { TrendingUp, Layers, BarChart3 } from 'lucide-react';
import { COLORS } from '../utils/constants';

export default function ChartSection({ trendData, channelData, productData }) {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      {/* Revenue Trend */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-sm">
        <h3 className="mb-6 flex items-center gap-2 text-lg font-semibold text-white"><TrendingUp size={20} className="text-slate-500" /> Revenue Trend</h3>
        <div className="h-80">
          <ResponsiveContainer>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
              <XAxis dataKey="date" fontSize={12} axisLine={false} tickLine={false} stroke="#64748b" />
              <YAxis fontSize={12} axisLine={false} tickLine={false} stroke="#64748b" tickFormatter={v => `$${v}`} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155', color: '#fff' }} />
              <Line type="monotone" dataKey="revenue" stroke="#818cf8" strokeWidth={3} dot={{ r: 4, fill: '#818cf8', strokeWidth: 2, stroke: '#0f172a' }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* Revenue by Channel */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white"><Layers size={20} className="text-slate-500" /> Revenue by Channel</h3>
          <div className="flex items-center h-48 select-none">
            <div className="h-full w-1/2 pointer-events-none">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={channelData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                    {channelData.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155', color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-2">
              {channelData.map((e, i) => (
                <div key={e.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-slate-400">{e.name}</span>
                  </div>
                  <span className="font-semibold text-white">${e.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Products */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white"><BarChart3 size={20} className="text-slate-500" /> Top Products</h3>
          <div className="h-48">
            <ResponsiveContainer>
              <BarChart data={productData} layout="vertical" margin={{ left: 40 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} fontSize={12} width={100} stroke="#64748b" />
                <Tooltip cursor={false} contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', color: '#fff' }} />
                <Bar dataKey="revenue" fill="#818cf8" radius={[0, 4, 4, 0]} barSize={24} activeBar={{ fill: '#a5b4fc', stroke: '#c7d2fe', strokeWidth: 1 }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
