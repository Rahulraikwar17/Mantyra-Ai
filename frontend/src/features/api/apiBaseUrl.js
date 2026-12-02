const apiOrigin = import.meta.env.VITE_API_URL ?? "";

export const apiBaseUrl = `${apiOrigin.replace(/\/+$/, "")}/api/v1`;