import { describe, expect, it } from "vitest";
import { validatePaymentConfig } from "../core/validator";
import { ValidationError } from "../utils/errors";
import type { RemitaPaymentConfig } from "../types";

function createValidConfig(): RemitaPaymentConfig {
  return {
    key: "demo-key",
    rrr: "321489526389",
    transactionId: "trx-123",
  };
}

describe("validatePaymentConfig", () => {
  it("returns the same config when valid", () => {
    const config = createValidConfig();
    const result = validatePaymentConfig(config);

    expect(result).toBe(config);
  });

  it("throws when rrr is missing", () => {
    const config = createValidConfig() as Partial<RemitaPaymentConfig>;
    delete config.rrr;

    expect(() => validatePaymentConfig(config as RemitaPaymentConfig)).toThrow(
      "rrr is required and must be a non-empty string",
    );
  });

  it("throws for invalid rrr value", () => {
    const config = createValidConfig();
    config.rrr = "";

    expect(() => validatePaymentConfig(config)).toThrow(ValidationError);
  });

  it("throws when transactionId is invalid", () => {
    const config = createValidConfig();
    config.transactionId = Number.NaN;

    expect(() => validatePaymentConfig(config)).toThrow(
      "transactionId must be a non-empty string or a finite number when provided",
    );
  });

  it("accepts RRR flow with optional extendedData", () => {
    const config: RemitaPaymentConfig = {
      key: "demo-key",
      rrr: 321489526389,
    };

    expect(() => validatePaymentConfig(config)).not.toThrow();
  });

  it("accepts RRR flow with extended custom fields", () => {
    const config: RemitaPaymentConfig = {
      key: "demo-key",
      rrr: 321489526389,
      extendedData: {
        customFields: [
          {
            name: "orderId",
            value: "ORD-1",
          },
        ],
      },
    };

    expect(() => validatePaymentConfig(config)).not.toThrow();
  });
});
