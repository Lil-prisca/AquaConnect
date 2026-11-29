import { useState } from "react";

// Wraps an async action with loading + error state: const [run, loading, error] = useSubmit(fn)
export function useSubmit<A extends unknown[]>(fn: (...args: A) => Promise<unknown>) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const run = async (...args: A) => {
    setLoading(true);
    setError("");
    try {
      await fn(...args);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };
  return [run, loading, error] as const;
}
