import React from 'react';
import { Sparkles, Wand2, AlertCircle, Zap, Lightbulb } from 'lucide-react';
import { GEMINI_MODELS } from '../utils/constants';

// Helper for dynamic classes
const cn = (...inputs) => inputs.filter(Boolean).join(' ');

export default function AIIntelligence({
  selectedModel,
  setSelectedModel,
  generateAIInsights,
  isGenerating,
  aiInsights,
  aiError
}) {
  return (
    <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/40 p-6 flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Sparkles size={20} className="text-indigo-400" />
          <h3 className="text-lg font-semibold text-white">AI Intelligence</h3>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="bg-slate-800 border-slate-700 text-xs rounded-lg py-1.5 focus:ring-indigo-500 text-slate-200"
          >
            {GEMINI_MODELS.map(group => (
              <optgroup key={group.group} label={group.group} className="bg-slate-900 text-slate-400">
                {group.models.map(m => (
                  <option key={m.value} value={m.value} className="bg-slate-800 text-slate-200">
                    {m.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <button
            onClick={generateAIInsights}
            disabled={isGenerating}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white text-xs font-bold py-2 px-4 rounded-xl transition-all shadow-lg shadow-indigo-900/20"
          >
            {isGenerating ? <div className="animate-spin h-3 w-3 border-2 border-white/30 border-t-white rounded-full" /> : <Wand2 size={14} />}
            {aiInsights ? 'Refresh' : 'Generate'} Report
          </button>
        </div>
      </div>

      {aiError ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-rose-500/5 border border-rose-500/20 rounded-xl animate-pulse">
          <AlertCircle size={32} className="text-rose-500 mb-4" />
          <h4 className="text-rose-400 font-bold mb-2">Service Limit Reached</h4>
          <p className="text-slate-400 text-sm max-w-sm text-center">
            {aiError}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => setSelectedModel('gemini-2.0-flash')}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 underline underline-offset-4"
            >
              Switch to Stable Flash
            </button>
            <span className="text-slate-700">|</span>
            <button
              onClick={generateAIInsights}
              className="text-xs font-bold text-slate-400 hover:text-slate-300 underline underline-offset-4"
            >
              Try Again Now
            </button>
          </div>
        </div>
      ) : aiInsights ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
          {[
            { title: 'Alerts', color: 'rose', textColor: 'text-rose-400', bgColor: 'bg-rose-500/5', borderColor: 'border-rose-500/10', hoverBorder: 'hover:border-rose-500/30', icon: <AlertCircle size={14} />, data: aiInsights.alerts },
            { title: 'Opportunities', color: 'emerald', textColor: 'text-emerald-400', bgColor: 'bg-emerald-500/5', borderColor: 'border-emerald-500/10', hoverBorder: 'hover:border-emerald-500/30', icon: <Zap size={14} />, data: aiInsights.opportunities },
            { title: 'Suggestions', color: 'indigo', textColor: 'text-indigo-400', bgColor: 'bg-indigo-500/5', borderColor: 'border-indigo-500/10', hoverBorder: 'hover:border-indigo-500/30', icon: <Lightbulb size={14} />, data: aiInsights.suggestions }
          ].map(section => (
            <div key={section.title} className="space-y-3">
              <h4 className={cn("text-xs font-bold uppercase tracking-widest flex items-center gap-1.5", section.textColor)}>
                {section.icon} {section.title}
              </h4>
              <div className="space-y-2">
                {section.data.map((item, i) => (
                  <p key={i} className={cn("text-sm text-slate-300 p-2.5 rounded-lg border transition-all hover:translate-x-1", section.bgColor, section.borderColor, section.hoverBorder)}>
                    {item}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-800 rounded-xl bg-slate-900/20 p-8 text-center px-4">
          <div className="p-4 bg-indigo-500/10 rounded-full mb-4">
            <Sparkles size={32} className="text-indigo-400" />
          </div>
          <h4 className="text-white font-semibold mb-2 text-lg">AI Intelligence Ready</h4>
          <p className="text-slate-500 text-sm max-w-xs mb-6 mx-auto">
            Choose a model and generate a comprehensive report based on current performance metrics.
          </p>
          {!import.meta.env.VITE_GEMINI_API_KEY && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-4 py-2 text-xs text-amber-500 flex items-center gap-2">
              <AlertCircle size={12} />
              <span>Missing <strong>VITE_GEMINI_API_KEY</strong> in <code>.env</code>.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
