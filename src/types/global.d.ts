import type { RemitaEngine } from "./engine";

declare global {
  interface Window {
    RmPaymentEngine?: RemitaEngine;
  }
}

export {};
