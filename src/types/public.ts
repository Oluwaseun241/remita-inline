export type RemitaEnvironment = "production" | "demo";

export interface RemitaOpenOptions {
  autoOpen?: boolean;
}

export interface RemitaLibraryOptions {
  environment?: RemitaEnvironment;
  scriptUrl?: string;
  scriptId?: string;
  timeoutMs?: number;
  nonce?: string;
}
