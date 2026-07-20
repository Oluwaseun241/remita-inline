import { useCallback, useState } from "react";
import { startRemitaPayment } from "../core/payment";
import type { RemitaPaymentConfig } from "../types";
import type { RemitaStartPaymentOptions } from "../core/payment";

export interface UseRemitaInlineResult {
  pay: (
    config: RemitaPaymentConfig,
    options?: RemitaStartPaymentOptions,
  ) => Promise<void>;
  isLoading: boolean;
  error: Error | null;
  reset: () => void;
}

export function useRemitaInline(
  defaultOptions: RemitaStartPaymentOptions = {},
): UseRemitaInlineResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const pay = useCallback(
    async (config: RemitaPaymentConfig, options: RemitaStartPaymentOptions = {}) => {
      setIsLoading(true);
      setError(null);

      try {
        await startRemitaPayment(config, {
          ...defaultOptions,
          ...options,
        });
      } catch (err) {
        const nextError = err instanceof Error ? err : new Error("Payment initialization failed.");
        setError(nextError);
        throw nextError;
      } finally {
        setIsLoading(false);
      }
    },
    [defaultOptions],
  );

  const reset = useCallback(() => {
    setError(null);
  }, []);

  return {
    pay,
    isLoading,
    error,
    reset,
  };
}
