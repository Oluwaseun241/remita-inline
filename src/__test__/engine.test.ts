import { describe, expect, it, vi } from "vitest";
import { initRemitaEngine, toEnginePaymentConfig } from "../core/engine";
import type { RemitaPaymentConfig } from "../types";

function createValidConfig(): RemitaPaymentConfig {
  return {
    key: "demo-key",
    rrr: "321489526389",
    transactionId: "trx-123",
    extendedData: {
      customFields: [
        {
          name: "orderId",
          value: "ORD-1",
        },
      ],
    },
  };
}

describe("toEnginePaymentConfig", () => {
  it("injects processRrr and rrr custom field into the engine payload", () => {
    const result = toEnginePaymentConfig(createValidConfig());

    expect(result.processRrr).toBe(true);
    expect(result.extendedData.customFields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: "rrr", value: "321489526389" }),
      ]),
    );
  });
});

describe("initRemitaEngine", () => {
  it("passes flattened config into window.RmPaymentEngine.init", () => {
    const init = vi.fn().mockReturnValue({ openIframe: vi.fn() });
    const win = {
      RmPaymentEngine: {
        init,
      },
    } as unknown as Window & {
      RmPaymentEngine: {
        init: typeof init;
      };
    };

    initRemitaEngine(createValidConfig(), win);

    expect(init).toHaveBeenCalledWith(
      expect.objectContaining({
        processRrr: true,
      }),
    );
  });
});
