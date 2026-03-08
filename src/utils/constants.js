export const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export const GEMINI_MODELS = [
  {
    group: "Stable Models (Free Tier)",
    models: [
      { value: "gemini-2.5-flash", label: "Gemini 2.5 Flash" },
      { value: "gemini-2.0-flash", label: "Gemini 2.0 Flash" }
    ]
  },
  {
    group: "Latest Previews (Experimental)",
    models: [
      { value: "gemini-3.1-flash-lite-preview", label: "Gemini 3.1 Flash-Lite" },
      { value: "gemini-3.1-pro-preview", label: "Gemini 3.1 Pro" }
    ]
  },
  {
    group: "Pro Models (Quota Limited)",
    models: [
      { value: "gemini-2.5-pro", label: "Gemini 2.5 Pro" }
    ]
  }
];
