import { useState, useCallback } from 'react';
import { validateClient } from '@/lib/rss';
import { validationCache } from '@/lib/cache';
import type { ValidationResult } from '@/types';

export function useValidation() {
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validate = useCallback(
    async ({
      articleId,
      title,
      link,
      forceRefresh = false,
    }: {
      articleId: string;
      title: string;
      link: string;
      forceRefresh?: boolean;
    }): Promise<ValidationResult> => {
      setLoading(true);
      setError(null);
      setResult(null);

      try {
        if (!forceRefresh) {
          try {
            const cached = await validationCache.get(articleId);
            if (cached) {
              const cachedResult: ValidationResult = { ...cached, cached: true };
              setResult(cachedResult);
              return cachedResult;
            }
          } catch {
            // proceed to live validation if IndexedDB is unavailable
          }
        }

        const data = (await validateClient.validate({ articleId, title, link })) as ValidationResult;
        setResult(data);
        try {
          await validationCache.set(articleId, data);
        } catch {
          // ignore cache write failure
        }
        return data;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Validation failed';
        setError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const clear = useCallback(() => {
    setResult(null);
    setError(null);
    setLoading(false);
  }, []);

  const provider = result?.provider ?? null;
  const cached = result?.cached ?? false;

  return { result, loading, error, provider, cached, validate, clear };
}
