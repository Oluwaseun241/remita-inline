import { beforeEach, describe, expect, it, vi } from "vitest";
import { startRemitaPayment } from "../core/payment";
import type { RemitaPaymentConfig } from "../types";

const validatePaymentConfigMock = vi.hoisted(() => vi.fn());
const loadRemitaScriptMock = vi.hoisted(() => vi.fn());
const initRemitaEngineMock = vi.hoisted(() => vi.fn());
const openIframeMock = vi.hoisted(() => vi.fn());

vi.mock("../core/validator", () => ({
  validatePaymentConfig: validatePaymentConfigMock,
}));

vi.mock("../core/loader", () => ({
  loadRemitaScript: loadRemitaScriptMock,
}));

vi.mock("../core/engine", () => ({
  initRemitaEngine: initRemitaEngineMock,
}));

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

describe("startRemitaPayment", () => {
  beforeEach(() => {
    validatePaymentConfigMock.mockReset();
    loadRemitaScriptMock.mockReset();
    initRemitaEngineMock.mockReset();
    openIframeMock.mockReset();
  });

  it("validates, loads script, initializes engine and auto-opens by default", async () => {
    const config = createValidConfig();
    loadRemitaScriptMock.mockResolvedValue(undefined);
    initRemitaEngineMock.mockReturnValue({ openIframe: openIframeMock });

    const result = await startRemitaPayment(config);

    expect(validatePaymentConfigMock).toHaveBeenCalledWith(config);
    expect(loadRemitaScriptMock).toHaveBeenCalledWith({});
    expect(initRemitaEngineMock).toHaveBeenCalledWith(config);
    expect(openIframeMock).toHaveBeenCalledTimes(1);

    result.open();
    expect(openIframeMock).toHaveBeenCalledTimes(2);
  });

  it("does not auto-open when autoOpen is false", async () => {
    const config = createValidConfig();
    loadRemitaScriptMock.mockResolvedValue(undefined);
    initRemitaEngineMock.mockReturnValue({ openIframe: openIframeMock });

    await startRemitaPayment(config, { autoOpen: false, scriptId: "x" });

    expect(loadRemitaScriptMock).toHaveBeenCalledWith({ autoOpen: false, scriptId: "x" });
    expect(openIframeMock).not.toHaveBeenCalled();
  });
});
