import { createClient } from "@/utils/supabase/client";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

interface AnalyzeRequest {
  entry_id: string;
  user_id: string;
  text: string;
}

interface SearchRequest {
  user_id: string;
  query: string;
  limit?: number;
}

/**
 * Gets the current active user from Supabase
 */
export async function getCurrentUser() {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

/**
 * Authenticated fetch to the FastAPI backend.
 * Sends the Supabase JWT token so the backend can verify the user.
 */
async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }

  return response.json();
}

/**
 * API Client for interacting with the AI Backend
 */
export const aiClient = {
  analyzeEntry: (data: AnalyzeRequest) => 
    fetchWithAuth("/reflection/analyze", {
      method: "POST",
      body: JSON.stringify(data),
    }),
    
  semanticSearch: (data: SearchRequest) => 
    fetchWithAuth("/search/query", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
