import useSWR from "swr";
import type { SWRConfiguration } from "swr";

const defaultConfig: SWRConfiguration = {
  dedupingInterval: 30000,    // Don't re-fetch within 30 seconds
  revalidateOnFocus: true,    // Re-fetch when user comes back to tab
  revalidateOnReconnect: true, // Re-fetch when internet comes back
  errorRetryCount: 2,         // Only retry twice on error
  revalidateIfStale: false,   // Don't revalidate stale data if component remounts quickly
  keepPreviousData: true,     // Keep showing old data while fetching new data
};

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  return res.json();
};

export function useFetch<T = any>(
  url: string | null,
  config?: SWRConfiguration
) {
  return useSWR<T>(url, fetcher, { ...defaultConfig, ...config });
}

// For mutations (POST, PUT, DELETE) - returns a function that also mutates the SWR cache
export async function mutateFetch<T = any>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// Revalidate a specific cache key (e.g., after CRUD operation)
export { mutate } from "swr";
