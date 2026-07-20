import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useRemitaInline } from "../hooks/useRemitaInline";
import type { RemitaPaymentConfig } from "../types";

const startRemitaPaymentMock = vi.hoisted(() => vi.fn());

vi.mock("../core/payment", () => ({
  startRemitaPayment: startRemitaPaymentMock,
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

describe("useRemitaInline", () => {
  beforeEach(() => {
    startRemitaPaymentMock.mockReset();
  });

  it("calls startRemitaPayment with merged options", async () => {
    const config = createValidConfig();
    startRemitaPaymentMock.mockResolvedValue(undefined);

    const { result } = renderHook(() => useRemitaInline({ scriptId: "default-id" }));

    await act(async () => {
      await result.current.pay(config, { autoOpen: false });
    });

    expect(startRemitaPaymentMock).toHaveBeenCalledWith(config, {
      scriptId: "default-id",
      autoOpen: false,
    });
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it("captures and rethrows payment initialization errors", async () => {
    const config = createValidConfig();
    const expectedError = new Error("boom");
    startRemitaPaymentMock.mockRejectedValue(expectedError);

    const { result } = renderHook(() => useRemitaInline());
    let thrown: unknown;

    await act(async () => {
      try {
        await result.current.pay(config);
      } catch (error) {
        thrown = error;
      }
    });

    expect(thrown).toBe(expectedError);

    await waitFor(() => {
      expect(result.current.error).toBe(expectedError);
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.error).toBeNull();
  });
});
