import { useState, useCallback } from 'react';
import { validateClient } from '@/lib/rss';
import type { ValidationResult } from '@/types';

export function useValidation() {
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validate = useCallback(async ({ articleId, title, link }: { articleId: string; title: string; link: string }) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await validateClient.validate({ articleId, title, link });
      setResult(data as ValidationResult);
      return data;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Validation failed';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setResult(null);
    setError(null);
    setLoading(false);
  }, []);

  const provider = result?.provider ?? null;
  const cached = result?.cached ?? false;

  return { result, loading, error, provider, cached, validate, clear };
}
