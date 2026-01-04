type AuthResponse = {
  token?: string;
  user?: { id: string; email: string; name?: string };
  error?: string;
};

const API_BASE = (import.meta.env.VITE_API_BASE as string) || 'http://localhost:4000';

export async function signup(data: { email: string; password: string; name?: string }): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Signup failed' };
  return json;
}

export async function login(data: { email: string; password: string }): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Login failed' };
  return json;
}

export function saveToken(token?: string) {
  if (!token) return;
  localStorage.setItem('auth_token', token);
}

function authHeaders() {
  const token = localStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getTransactions() {
  const res = await fetch(`${API_BASE}/api/transactions`, { headers: { ...authHeaders() } });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to load transactions' } as any;
  return json;
}

export async function createTransaction(data: { amount: number; category?: string; note?: string; date?: string }) {
  const res = await fetch(`${API_BASE}/api/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to create' } as any;
  return json;
}

export async function deleteTransaction(id: string) {
  const res = await fetch(`${API_BASE}/api/transactions/${id}`, {
    method: 'DELETE',
    headers: { ...authHeaders() },
  });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to delete' } as any;
  return json;
}

export async function getBudgets() {
  const res = await fetch(`${API_BASE}/api/budgets`, { headers: { ...authHeaders() } });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to load budgets' } as any;
  return json;
}

export async function createBudget(data: { name: string; amount: number; period?: string }) {
  const res = await fetch(`${API_BASE}/api/budgets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to create budget' } as any;
  return json;
}

export async function updateBudget(id: string, data: any) {
  const res = await fetch(`${API_BASE}/api/budgets/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to update budget' } as any;
  return json;
}

export async function deleteBudget(id: string) {
  const res = await fetch(`${API_BASE}/api/budgets/${id}`, {
    method: 'DELETE',
    headers: { ...authHeaders() },
  });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to delete budget' } as any;
  return json;
}

// Gamification API
export async function getChallenges() {
  const res = await fetch(`${API_BASE}/api/gamification/challenges`, { headers: { ...authHeaders() } });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to load challenges' } as any;
  return json;
}

export async function createChallenge(data: { title: string; description?: string; xpReward?: number; frequency?: string }) {
  const res = await fetch(`${API_BASE}/api/gamification/challenges`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to create challenge' } as any;
  return json;
}

export async function completeChallenge(id: string) {
  const res = await fetch(`${API_BASE}/api/gamification/challenges/${id}/complete`, { method: 'POST', headers: { ...authHeaders() } });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to complete challenge' } as any;
  return json;
}

export async function getChallengeHistory(challengeId: string) {
  const res = await fetch(`${API_BASE}/api/gamification/challenges/${challengeId}/history`, { headers: { ...authHeaders() } });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to load history' } as any;
  return json;
}

export async function getMyCompletions() {
  const res = await fetch(`${API_BASE}/api/gamification/challenges/history`, { headers: { ...authHeaders() } });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to load completions' } as any;
  return json;
}

export async function getLeaderboard() {
  const res = await fetch(`${API_BASE}/api/gamification/leaderboard`);
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to load leaderboard' } as any;
  return json;
}

// Advisor AI
export async function advisorQuery(prompt: string) {
  const res = await fetch(`${API_BASE}/api/advisor-ai/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ prompt }),
  });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Advisor query failed' } as any;
  return json;
}

export async function getAdvisorHistory() {
  const res = await fetch(`${API_BASE}/api/advisor-ai/history`, { headers: { ...authHeaders() } });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to load advisor history' } as any;
  return json;
}

export async function saveGeminiKey(key?: string) {
  const res = await fetch(`${API_BASE}/api/advisor-ai/key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ key }),
  });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to save key' } as any;
  return json;
}

export async function hasGeminiKey() {
  const res = await fetch(`${API_BASE}/api/advisor-ai/key`, { headers: { ...authHeaders() } });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to check key' } as any;
  return json;
}

// Budget bot
export async function getBudgetSuggestions() {
  const res = await fetch(`${API_BASE}/api/budget-bot/suggestions`, { headers: { ...authHeaders() } });
  const json = await res.json();
  if (!res.ok) return { error: json?.error || 'Failed to load suggestions' } as any;
  return json;
}
