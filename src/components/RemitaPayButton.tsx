import { useCallback } from "react";
import type { ButtonHTMLAttributes, MouseEvent } from "react";
import { useRemitaInline } from "../hooks/useRemitaInline";
import type { RemitaPaymentConfig } from "../types";
import type { RemitaStartPaymentOptions } from "../core/payment";

export interface RemitaPayButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  paymentConfig: RemitaPaymentConfig;
  paymentOptions?: RemitaStartPaymentOptions;
  onPaymentStart?: () => void;
  onPaymentError?: (error: Error) => void;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  loadingText?: string;
}

export function RemitaPayButton({
  paymentConfig,
  paymentOptions,
  onPaymentStart,
  onPaymentError,
  onClick,
  loadingText = "Processing...",
  disabled,
  children,
  ...props
}: RemitaPayButtonProps) {
  const { pay, isLoading } = useRemitaInline();

  const handleClick = useCallback(
    async (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);

      if (event.defaultPrevented || isLoading) {
        return;
      }

      onPaymentStart?.();

      try {
        await pay(paymentConfig, paymentOptions);
      } catch (error) {
        if (onPaymentError) {
          onPaymentError(error instanceof Error ? error : new Error("Payment failed."));
        }
      }
    },
    [isLoading, onClick, onPaymentError, onPaymentStart, pay, paymentConfig, paymentOptions],
  );

  return (
    <button
      type="button"
      {...props}
      disabled={disabled || isLoading}
      onClick={handleClick}
    >
      {isLoading ? loadingText : children ?? "Pay with Remita"}
    </button>
  );
}
