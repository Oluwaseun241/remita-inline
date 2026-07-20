import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RemitaPayButton } from "../components/RemitaPayButton";
import { useRemitaInline } from "../hooks/useRemitaInline";
import type { RemitaPaymentConfig } from "../types";

vi.mock("../hooks/useRemitaInline", () => ({
  useRemitaInline: vi.fn(),
}));

const mockedUseRemitaInline = vi.mocked(useRemitaInline);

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

describe("RemitaPayButton", () => {
  beforeEach(() => {
    mockedUseRemitaInline.mockReset();
  });

  it("triggers payment flow and onPaymentStart on click", async () => {
    const payMock = vi.fn().mockResolvedValue(undefined);
    const onPaymentStart = vi.fn();

    mockedUseRemitaInline.mockReturnValue({
      pay: payMock,
      isLoading: false,
      error: null,
      reset: vi.fn(),
    });

    render(
      <RemitaPayButton paymentConfig={createValidConfig()} onPaymentStart={onPaymentStart}>
        Pay Now
      </RemitaPayButton>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Pay Now" }));

    await waitFor(() => {
      expect(onPaymentStart).toHaveBeenCalledTimes(1);
      expect(payMock).toHaveBeenCalledTimes(1);
    });
  });

  it("does not trigger pay when click is prevented", async () => {
    const payMock = vi.fn().mockResolvedValue(undefined);

    mockedUseRemitaInline.mockReturnValue({
      pay: payMock,
      isLoading: false,
      error: null,
      reset: vi.fn(),
    });

    render(
      <RemitaPayButton
        paymentConfig={createValidConfig()}
        onClick={(event) => {
          event.preventDefault();
        }}
      >
        Pay Now
      </RemitaPayButton>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Pay Now" }));

    await waitFor(() => {
      expect(payMock).not.toHaveBeenCalled();
    });
  });

  it("calls onPaymentError when pay fails", async () => {
    const payMock = vi.fn().mockRejectedValue(new Error("failed"));
    const onPaymentError = vi.fn();

    mockedUseRemitaInline.mockReturnValue({
      pay: payMock,
      isLoading: false,
      error: null,
      reset: vi.fn(),
    });

    render(
      <RemitaPayButton
        paymentConfig={createValidConfig()}
        onPaymentError={onPaymentError}
      >
        Pay Now
      </RemitaPayButton>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Pay Now" }));

    await waitFor(() => {
      expect(onPaymentError).toHaveBeenCalledTimes(1);
    });
  });

  it("shows loading text and disabled state", () => {
    mockedUseRemitaInline.mockReturnValue({
      pay: vi.fn(),
      isLoading: true,
      error: null,
      reset: vi.fn(),
    });

    render(
      <RemitaPayButton paymentConfig={createValidConfig()} loadingText="Please wait...">
        Pay Now
      </RemitaPayButton>,
    );

    const button = screen.getByRole("button", { name: "Please wait..." });
    expect(button).toBeDisabled();
  });
});
