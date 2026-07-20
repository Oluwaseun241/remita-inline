import type { RemitaEnginePaymentConfig } from "./config";

export interface RemitaEngineSession {
  openIframe: () => void;
  showPaymentWidget?: () => void;
}

export interface RemitaEngine {
  init: (config: RemitaEnginePaymentConfig) => RemitaEngineSession;
}

export interface RemitaGlobalWindow extends Window {
  RmPaymentEngine?: RemitaEngine;
}
