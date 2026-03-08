import React, { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  DollarSign, ShoppingBag, TrendingUp, Percent,
  LayoutDashboard, Calendar, Zap, Target,
  Layers
} from 'lucide-react';

// Utils & Constants
import { COLORS, GEMINI_MODELS } from './utils/constants';

// Components
import StatCard from './components/StatCard';
import InsightMiniCard from './components/InsightMiniCard';
import AIIntelligence from './components/AIIntelligence';
import ChartSection from './components/ChartSection';
import DataTable from './components/DataTable';

export default function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    channel: 'All',
    product: 'All',
    startDate: '',
    endDate: ''
  });
  const [aiInsights, setAiInsights] = useState(null);
  const [aiError, setAiError] = useState(null);
  const [selectedModel, setSelectedModel] = useState('gemini-2.0-flash');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/sales');
        if (!response.ok) throw new Error('Failed to fetch data');
        const fetchedData = await response.json();
        const validData = fetchedData.filter(row => row.date); // Ensure data has a date field
        setData(validData);
        if (validData.length > 0) {
          const dates = validData.map(d => d.date).sort();
          setFilters(prev => ({
            ...prev,
            startDate: dates[0],
            endDate: dates[dates.length - 1]
          }));
        }
        setLoading(false);
      } catch (err) {
        console.error("Fetch Error:", err);
        setAiError("Failed to connect to the data API. Make sure the server is running (npm run server).");
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredData = useMemo(() => {
    return data.filter(row => {
      const channelMatch = filters.channel === 'All' || row.channel === filters.channel;
      const productMatch = filters.product === 'All' || row.product === filters.product;
      const dateMatch = (!filters.startDate || row.date >= filters.startDate) &&
        (!filters.endDate || row.date <= filters.endDate);
      return channelMatch && productMatch && dateMatch;
    });
  }, [data, filters]);

  const stats = useMemo(() => {
    const totalRevenue = filteredData.reduce((sum, row) => sum + (row.revenue || 0), 0);
    const totalOrders = filteredData.reduce((sum, row) => sum + (row.orders || 0), 0);
    const totalCost = filteredData.reduce((sum, row) => sum + (row.cost || 0), 0);
    return {
      revenue: totalRevenue,
      orders: totalOrders,
      profit: totalRevenue - totalCost,
      aov: totalOrders > 0 ? totalRevenue / totalOrders : 0
    };
  }, [filteredData]);

  const trendData = useMemo(() => {
    const grouped = filteredData.reduce((acc, row) => {
      acc[row.date] = acc[row.date] || { date: row.date, revenue: 0 };
      acc[row.date].revenue += row.revenue || 0;
      return acc;
    }, {});
    return Object.values(grouped).sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [filteredData]);

  const channelData = useMemo(() => {
    const grouped = filteredData.reduce((acc, row) => {
      acc[row.channel] = acc[row.channel] || { name: row.channel, value: 0 };
      acc[row.channel].value += row.revenue || 0;
      return acc;
    }, {});
    return Object.values(grouped);
  }, [filteredData]);

  const productData = useMemo(() => {
    const grouped = filteredData.reduce((acc, row) => {
      acc[row.product] = acc[row.product] || { name: row.product, revenue: 0 };
      acc[row.product].revenue += row.revenue || 0;
      return acc;
    }, {});
    return Object.values(grouped).sort((a, b) => b.revenue - a.revenue);
  }, [filteredData]);

  const computedInsights = useMemo(() => {
    if (filteredData.length === 0) return null;

    const dayWise = filteredData.reduce((acc, row) => {
      acc[row.date] = (acc[row.date] || 0) + (row.revenue || 0);
      return acc;
    }, {});
    const bestDay = Object.entries(dayWise).sort((a, b) => b[1] - a[1])[0];

    const channelConv = filteredData.reduce((acc, row) => {
      acc[row.channel] = acc[row.channel] || { orders: 0, visitors: 0 };
      acc[row.channel].orders += row.orders || 0;
      acc[row.channel].visitors += row.visitors || 0;
      return acc;
    }, {});

    const bestConv = Object.entries(channelConv)
      .map(([name, s]) => ({ name, rate: s.visitors > 0 ? s.orders / s.visitors : 0 }))
      .sort((a, b) => b.rate - a.rate)[0];

    return {
      bestProduct: productData[0]?.name || 'N/A',
      bestChannel: [...channelData].sort((a, b) => b.value - a.value)[0]?.name || 'N/A',
      highestRevenueDay: bestDay ? bestDay[0] : 'N/A',
      bestConvChannel: bestConv?.name || 'N/A',
      bestConvRate: bestConv ? (bestConv.rate * 100).toFixed(1) + '%' : '0%'
    };
  }, [filteredData, productData, channelData]);

  const generateAIInsights = async () => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      alert("Please add VITE_GEMINI_API_KEY to your .env file!");
      return;
    }

    setAiError(null);
    setIsGenerating(true);
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: selectedModel });
      const prompt = `Analyze this sales data summary and provide 2-3 Alerts, Opportunities, and Suggestions.
      Data Summary: Revenue $${stats.revenue}, Orders ${stats.orders}, Best product: ${computedInsights?.bestProduct}.
      Format as JSON with keys: alerts, opportunities, suggestions. Keep each insight 1 short sentence. 
      Important: Return ONLY the raw JSON string.`;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      // Improved JSON extraction
      const jsonStart = text.indexOf('{');
      const jsonEnd = text.lastIndexOf('}') + 1;
      const cleanJson = text.slice(jsonStart, jsonEnd);
      setAiInsights(JSON.parse(cleanJson));
    } catch (e) {
      console.error("Gemini Error Detail:", e);
      setAiInsights(null);
      if (e.message?.includes('429')) {
        setAiError("Quota Exceeded (429). You've hit your Gemini limit. Try switching to 'Gemini 1.5 Flash 8B' for a higher limit or wait a few minutes.");
      } else if (e.message?.includes('403')) {
        setAiError("Access Forbidden (403). Your API Key might be invalid or not authorized for this model.");
      } else if (e.message?.includes('404')) {
        setAiError(`Model Not Found (404). The selected model '${selectedModel}' might not be available yet or name is incorrect.`);
      } else {
        setAiError(e.message || "Connection failed. Please check your internet and API Key.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const uniqueChannels = ['All', ...new Set(data.map(r => r.channel))].filter(Boolean);
  const uniqueProducts = ['All', ...new Set(data.map(r => r.product))].filter(Boolean);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#020617]">
        <div className="animate-spin text-indigo-500">
          <LayoutDashboard size={48} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200">
      {/* Navigation & Header */}
      <nav className="sticky top-0 z-50 border-b border-slate-800 bg-[#020617]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-2 lg:mb-0">
            <div className="rounded-lg bg-indigo-600 p-2 text-white">
              <LayoutDashboard size={20} />
            </div>
            <h1 className="text-lg font-bold tracking-tight text-white hidden sm:block">Vibe Dashboard</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:gap-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-slate-400" />
              <div className="flex items-center gap-1">
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters(p => ({ ...p, startDate: e.target.value }))}
                  className="rounded-md border-slate-700 bg-slate-900 py-1 px-2 text-xs focus:ring-2 focus:ring-indigo-500 text-slate-200"
                />
                <span className="text-slate-600">-</span>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters(p => ({ ...p, endDate: e.target.value }))}
                  className="rounded-md border-slate-700 bg-slate-900 py-1 px-2 text-xs focus:ring-2 focus:ring-indigo-500 text-slate-200"
                />
              </div>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden md:block" />
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase text-slate-400">Channel</span>
                <select
                  value={filters.channel}
                  onChange={(e) => setFilters(p => ({ ...p, channel: e.target.value }))}
                  className="rounded-md border-slate-700 bg-slate-900 py-1 px-2 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 text-slate-200"
                >
                  {uniqueChannels.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase text-slate-500">Product</span>
                <select
                  value={filters.product}
                  onChange={(e) => setFilters(p => ({ ...p, product: e.target.value }))}
                  className="rounded-md border-slate-700 bg-slate-900 py-1 px-2 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 text-slate-200"
                >
                  {uniqueProducts.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* KPI Row */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Revenue" value={`$${stats.revenue.toLocaleString()}`} icon={<DollarSign className="text-indigo-600" size={20} />} trend="+12.5%" />
          <StatCard title="Total Orders" value={stats.orders.toLocaleString()} icon={<ShoppingBag className="text-emerald-600" size={20} />} trend="+8.2%" />
          <StatCard title="Profit" value={`$${stats.profit.toLocaleString()}`} icon={<TrendingUp className="text-blue-600" size={20} />} trend="+15.3%" />
          <StatCard title="AOV" value={`$${stats.aov.toFixed(2)}`} icon={<Percent className="text-amber-600" size={20} />} trend="-2.1%" />
        </div>

        {/* Insights Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500 mb-4 pt-2">
              <Zap size={16} className="text-amber-400" /> Quick Analytics
            </h3>
            <div className="grid grid-cols-1 gap-4">
              <InsightMiniCard label="Best Product" value={computedInsights?.bestProduct} icon={<Target size={16} className="text-indigo-400" />} />
              <InsightMiniCard label="Top Channel" value={computedInsights?.bestChannel} icon={<Layers size={16} className="text-emerald-400" />} />
              <InsightMiniCard label="Peak Revenue Day" value={computedInsights?.highestRevenueDay} icon={<Calendar size={16} className="text-blue-400" />} />
              <InsightMiniCard label="Best Conversion" value={`${computedInsights?.bestConvChannel} (${computedInsights?.bestConvRate})`} icon={<TrendingUp size={16} className="text-rose-400" />} />
            </div>
          </div>

          <AIIntelligence
            selectedModel={selectedModel}
            setSelectedModel={setSelectedModel}
            generateAIInsights={generateAIInsights}
            isGenerating={isGenerating}
            aiInsights={aiInsights}
            aiError={aiError}
          />
        </div>

        {/* Dynamic Charts Section */}
        <ChartSection
          trendData={trendData}
          channelData={channelData}
          productData={productData}
        />

        {/* Detailed Data Table */}
        <DataTable filteredData={filteredData} />
      </main>
    </div>
  );
}
