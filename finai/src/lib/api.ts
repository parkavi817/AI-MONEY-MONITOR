const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";

async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem("token");
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options?.headers,
  };
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });
  
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(err.message || err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

async function apiUpload<T>(endpoint: string, formData: FormData): Promise<T> {
  const token = localStorage.getItem("token");
  const headers: HeadersInit = {};
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    body: formData,
    headers,
  });
  
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(err.message || err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// Auth
export const authApi = {
  signup: (data: { name: string; email: string; password: string; age?: number; income?: number; expenses?: number; riskProfile?: string }) =>
    apiFetch<{ token: string; _id: string; name: string; email: string }>("/auth/signup", { method: "POST", body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) =>
    apiFetch<{ token: string; _id: string; name: string; email: string }>("/auth/login", { method: "POST", body: JSON.stringify(data) }),
};

// Dashboard / User
export const dashboardApi = {
  getSummary: () => apiFetch<any>("/user/summary"),
  getInsight: (data: { question: string }) =>
    apiFetch<any>("/user/insight", { method: "POST", body: JSON.stringify(data) }),
};

// FIRE Path
export const fireApi = {
  calculate: (data: { currentAge: number; retirementAge: number; monthlyExpenses: number; existingCorpus: number }) =>
    apiFetch<any>("/fire/plan", { method: "POST", body: JSON.stringify(data) }),
};

// Tax Wizard
export const taxApi = {
  analyze: (data: any) =>
    apiFetch<any>("/tax/calculate", { method: "POST", body: JSON.stringify(data) }),
  uploadForm16: (file: File) => {
    const fd = new FormData();
    fd.append("document", file);
    return apiUpload<any>("/tax/upload", fd);
  },
};

// Money Health Score
export const healthApi = {
  calculate: (data: any) =>
    apiFetch<any>("/health/score", { method: "POST", body: JSON.stringify(data) }),
};

// Life Event
export const lifeEventApi = {
  getAdvice: (data: { eventType: string; details: any }) =>
    apiFetch<any>("/advisor/life-event", { method: "POST", body: JSON.stringify(data) }),
};

// Portfolio X-Ray
export const portfolioApi = {
  upload: (file: File) => {
    const fd = new FormData();
    fd.append("statement", file);
    return apiUpload<any>("/mf/upload", fd);
  },
  analyze: (data: any) =>
    apiFetch<any>("/mf/analyze", { method: "POST", body: JSON.stringify(data) }),
};

// Couple's Planner
export const coupleApi = {
  plan: (data: { partnerBEmail: string; combinedGoals: any[]; jointInsurance: boolean }) =>
    apiFetch<any>("/couple/plan", { method: "POST", body: JSON.stringify(data) }),
};

// Floating Chatbot
export const chatApi = {
  ask: (data: { message: string }) =>
    apiFetch<{ reply: string }>("/chat/ask", { method: "POST", body: JSON.stringify(data) }),
};
