export type RemitaCurrencyCode = "NGN" | (string & {});

export type RemitaMetadataValue = string | number | boolean | null;

export interface RemitaExtendedDataCustomField {
  name: string;
  value: string | number | boolean;
}

export interface RemitaExtendedData {
  customFields?: RemitaExtendedDataCustomField[];
  [key: string]: unknown;
}

export interface RemitaSuccessfulPayment {
  status: string;
  transactionId: string;
  paymentReference?: string;
  message?: string;
  [key: string]: unknown;
}

export interface RemitaPaymentError {
  message: string;
  code?: string;
  cause?: unknown;
  [key: string]: unknown;
}

export interface RemitaPaymentConfig {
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

export interface RemitaEnginePaymentConfig extends Omit<RemitaPaymentConfig, "rrr"> {
  processRrr: true;
  extendedData: RemitaExtendedData;
}
