const apiOrigin = import.meta.env.VITE_API_URL
  ?? (import.meta.env.PROD ? "https://mantyra-ai-2.onrender.com" : "");

export const apiBaseUrl = `${apiOrigin.replace(/\/+$/, "")}/api/v1`;
