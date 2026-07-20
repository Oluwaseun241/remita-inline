import * as react from 'react';
import { ButtonHTMLAttributes, MouseEvent } from 'react';

type RemitaCurrencyCode = "NGN" | (string & {});
type RemitaMetadataValue = string | number | boolean | null;
interface RemitaExtendedDataCustomField {
    name: string;
    value: string | number | boolean;
}
interface RemitaExtendedData {
    customFields?: RemitaExtendedDataCustomField[];
    [key: string]: unknown;
}
interface RemitaSuccessfulPayment {
    status: string;
    transactionId: string;
    paymentReference?: string;
    message?: string;
    [key: string]: unknown;
}
interface RemitaPaymentError {
    message: string;
    code?: string;
    cause?: unknown;
    [key: string]: unknown;
}
interface RemitaPaymentConfig {
    key: string;
    rrr: string | number;
    transactionId?: string | number;
    extendedData?: RemitaExtendedData;
    currency?: RemitaCurrencyCode;
    metadata?: Record<string, RemitaMetadataValue>;
    onSuccess?: (response: RemitaSuccessfulPayment) => void;
    onError?: (error: RemitaPaymentError) => void;
    onClose?: () => void;
}
interface RemitaEnginePaymentConfig extends Omit<RemitaPaymentConfig, "rrr"> {
    processRrr: true;
    extendedData: RemitaExtendedData;
}

interface RemitaEngineSession {
    openIframe: () => void;
    showPaymentWidget?: () => void;
}
interface RemitaEngine {
    init: (config: RemitaEnginePaymentConfig) => RemitaEngineSession;
}
interface RemitaGlobalWindow extends Window {
    RmPaymentEngine?: RemitaEngine;
}

type RemitaEnvironment = "production" | "demo";
interface RemitaOpenOptions {
    autoOpen?: boolean;
}
interface RemitaLibraryOptions {
    environment?: RemitaEnvironment;
    scriptUrl?: string;
    scriptId?: string;
    timeoutMs?: number;
    nonce?: string;
}

declare function loadRemitaScript(options?: RemitaLibraryOptions): Promise<void>;

declare function getRemitaEngine(win?: RemitaGlobalWindow): RemitaEngine;
declare function initRemitaEngine(config: RemitaPaymentConfig, win?: RemitaGlobalWindow): RemitaEngineSession;
declare function toEnginePaymentConfig(config: RemitaPaymentConfig): RemitaEnginePaymentConfig;

declare function validatePaymentConfig(config: RemitaPaymentConfig): RemitaPaymentConfig;

type RemitaStartPaymentOptions = RemitaLibraryOptions & RemitaOpenOptions;
interface RemitaPaymentSession {
    open: () => void;
    session: RemitaEngineSession;
}
declare function startRemitaPayment(config: RemitaPaymentConfig, options?: RemitaStartPaymentOptions): Promise<RemitaPaymentSession>;

declare const REMITA_PRODUCTION_SCRIPT_URL = "https://login.remita.net/payment/v1/remita-pay-inline.bundle.js";
declare const REMITA_DEMO_SCRIPT_URL = "https://demo.remita.net/payment/v1/remita-pay-inline.bundle.js";

interface UseRemitaInlineResult {
    pay: (config: RemitaPaymentConfig, options?: RemitaStartPaymentOptions) => Promise<void>;
    isLoading: boolean;
    error: Error | null;
    reset: () => void;
}
declare function useRemitaInline(defaultOptions?: RemitaStartPaymentOptions): UseRemitaInlineResult;

interface RemitaPayButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
    paymentConfig: RemitaPaymentConfig;
    paymentOptions?: RemitaStartPaymentOptions;
    onPaymentStart?: () => void;
    onPaymentError?: (error: Error) => void;
    onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
    loadingText?: string;
}
declare function RemitaPayButton({ paymentConfig, paymentOptions, onPaymentStart, onPaymentError, onClick, loadingText, disabled, children, ...props }: RemitaPayButtonProps): react.JSX.Element;

export { REMITA_DEMO_SCRIPT_URL, REMITA_PRODUCTION_SCRIPT_URL, type RemitaCurrencyCode, type RemitaEngine, type RemitaEnginePaymentConfig, type RemitaEngineSession, type RemitaEnvironment, type RemitaGlobalWindow, type RemitaLibraryOptions, type RemitaMetadataValue, type RemitaOpenOptions, RemitaPayButton, type RemitaPaymentConfig, type RemitaPaymentError, type RemitaPaymentSession, type RemitaStartPaymentOptions, type RemitaSuccessfulPayment, type UseRemitaInlineResult, getRemitaEngine, initRemitaEngine, loadRemitaScript, startRemitaPayment, toEnginePaymentConfig, useRemitaInline, validatePaymentConfig };
