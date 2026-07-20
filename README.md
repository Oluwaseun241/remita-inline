# remita-inline

A fully-typed TypeScript wrapper for the Remita Inline payment SDK with an RRR-only integration flow.

The library supports one payment path:
- generate or receive an RRR upstream
- pass that RRR into the SDK
- open the Remita payment widget

It works as a plain function, a React hook, or a React button component.

## Installation

```bash
npm install remita-inline
```

If you use the React hook or button component, install React separately:

```bash
npm install react react-dom
```

## Quick start

```ts
import { startRemitaPayment } from "remita-inline";

await startRemitaPayment(
  {
    key: "your-public-key",
    rrr: "321489526389",
    transactionId: "unique-tx-id",
    onSuccess(response) {
      console.log("Payment successful", response.transactionId);
    },
    onError(error) {
      console.error("Payment failed", error.message);
    },
    onClose() {
      console.log("Payment modal closed");
    },
  },
  {
    environment: "demo",
  },
);
```

By default the widget opens automatically after the SDK loads. Pass `autoOpen: false` if you want to control when the widget appears.

## React hook

```tsx
import { useRemitaInline } from "remita-inline";

function RrrPaymentButton() {
  const { pay, isLoading, error, reset } = useRemitaInline({ environment: "demo" });

  const handlePay = async () => {
    try {
      await pay({
        key: "your-public-key",
        rrr: "321489526389",
        transactionId: "unique-tx-id",
        onSuccess(res) {
          console.log("Paid", res.transactionId);
        },
      });
    } catch {
      // error is already available in hook state
    }
  };

  return (
    <>
      {error && (
        <p>
          Payment failed: {error.message}{" "}
          <button onClick={reset}>Dismiss</button>
        </p>
      )}
      <button onClick={handlePay} disabled={isLoading}>
        {isLoading ? "Processing..." : "Pay with RRR"}
      </button>
    </>
  );
}
```

Per-call options are merged over hook-level defaults.

## React button component

```tsx
import { RemitaPayButton } from "remita-inline";

function Checkout() {
  return (
    <RemitaPayButton
      paymentConfig={{
        key: "your-public-key",
        rrr: "321489526389",
        transactionId: "unique-tx-id",
        onSuccess(res) {
          console.log("Paid", res.transactionId);
        },
      }}
      paymentOptions={{ environment: "demo" }}
      onPaymentStart={() => console.log("Payment started")}
      onPaymentError={(err) => console.error(err.message)}
      loadingText="Please wait..."
    >
      Pay with RRR
    </RemitaPayButton>
  );
}
```

All standard button attributes are forwarded. If your custom `onClick` calls `event.preventDefault()`, the payment flow is cancelled.

## Low-level API

```ts
import { loadRemitaScript, initRemitaEngine } from "remita-inline";

await loadRemitaScript({ environment: "demo", timeoutMs: 10000 });

const session = initRemitaEngine({
  key: "your-public-key",
  rrr: "321489526389",
  transactionId: "unique-tx-id",
});

session.openIframe();
```

Or defer opening with `startRemitaPayment`:

```ts
import { startRemitaPayment } from "remita-inline";

const { open } = await startRemitaPayment(
  {
    key: "your-public-key",
    rrr: "321489526389",
    transactionId: "unique-tx-id",
  },
  {
    autoOpen: false,
    environment: "demo",
  },
);

open();
```

## Configuration reference

### `RemitaPaymentConfig`

| Field | Type | Required | Description |
|---|---|---|---|
| `key` | `string` | Yes | Your Remita public key |
| `rrr` | `string \| number` | Yes | The Remita Retrieval Reference to pay |
| `transactionId` | `string \| number` | No | Optional transaction reference from your application |
| `extendedData` | `RemitaExtendedData` | No | Extra data merged into the internal Remita payload |
| `currency` | `RemitaCurrencyCode` | No | Optional currency override |
| `metadata` | `Record<string, string \| number \| boolean \| null>` | No | Arbitrary metadata |
| `onSuccess` | `(res: RemitaSuccessfulPayment) => void` | No | Called on successful payment |
| `onError` | `(err: RemitaPaymentError) => void` | No | Called on payment failure |
| `onClose` | `() => void` | No | Called when the payment modal closes |

### `RemitaExtendedData`

| Field | Type | Description |
|---|---|---|
| `customFields` | `RemitaExtendedDataCustomField[]` | Additional custom fields merged into the Remita payload |

The library always injects the `rrr` field into `extendedData.customFields` before calling the Remita engine. Any extra custom fields you provide are preserved.

### `RemitaStartPaymentOptions` / `RemitaLibraryOptions`

| Field | Type | Default | Description |
|---|---|---|---|
| `autoOpen` | `boolean` | `true` | Open the payment widget immediately |
| `environment` | `"demo" \| "production"` | `"production"` | Select the Remita SDK environment |
| `scriptUrl` | `string` | Environment-specific URL | Override the SDK script URL manually |
| `scriptId` | `string` | `"remita-inline-sdk"` | `id` attribute of the injected script tag |
| `timeoutMs` | `number` | `15000` | Script load timeout in milliseconds |
| `nonce` | `string` | None | CSP nonce for the injected script tag |

## Error handling

All library errors extend `RemitaError`.

| Class | Thrown when |
|---|---|
| `ValidationError` | Required fields such as `key` or `rrr` are missing or invalid |
| `ScriptLoadError` | The Remita SDK script fails to load, times out, or runs outside a browser |
| `EngineError` | `window.RmPaymentEngine` is missing or returns an invalid session |

```ts
import {
  startRemitaPayment,
  ValidationError,
  ScriptLoadError,
} from "remita-inline";

try {
  await startRemitaPayment({
    key: "your-public-key",
    rrr: "321489526389",
  });
} catch (error) {
  if (error instanceof ValidationError) {
    showFormError(error.message);
  } else if (error instanceof ScriptLoadError) {
    showNetworkError();
  } else {
    throw error;
  }
}
```

## Advanced options

### Demo vs production

```ts
await startRemitaPayment(config, { environment: "demo" });
await startRemitaPayment(config, { environment: "production" });
```

### Pre-loading the script

```ts
import { loadRemitaScript } from "remita-inline";

await loadRemitaScript({ environment: "demo" });
```

`loadRemitaScript` is idempotent: concurrent calls share one in-flight Promise, and if the engine is already on `window` it returns immediately.

### Content Security Policy (CSP)

```ts
await startRemitaPayment(config, { nonce: "abc123" });
```

### Adding extra custom fields

```ts
await startRemitaPayment({
  key: "your-public-key",
  rrr: "321489526389",
  extendedData: {
    customFields: [
      { name: "orderId", value: "ORD-123" },
      { name: "customerTier", value: "gold" },
    ],
  },
});
```

## TypeScript

All public types are exported from the package root:

```ts
import type {
  RemitaEngine,
  RemitaEnginePaymentConfig,
  RemitaEngineSession,
  RemitaExtendedData,
  RemitaExtendedDataCustomField,
  RemitaPaymentConfig,
  RemitaPaymentError,
  RemitaPaymentSession,
  RemitaStartPaymentOptions,
  RemitaSuccessfulPayment,
  UseRemitaInlineResult,
} from "remita-inline";
```

The package ships with declaration files and source maps in `dist/`. Both ESM and CJS consumers are supported via the `exports` field in `package.json`.

## Browser support

Requires a browser with native `Promise`, `addEventListener`, and `document.createElement`. Equivalent to ES2020 environments. The library is browser-only because the Remita SDK depends on `window` and `document`.

For Next.js, render payment UI inside a `"use client"` component or guard execution with `typeof window !== "undefined"`.

## Contributing

```bash
git clone https://github.com/your-org/remita-inline
cd remita-inline
npm install

npm run typecheck
npm test
npm run build
```

## License

[MIT](LICENSE)
