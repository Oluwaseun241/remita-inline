'use strict';

var react = require('react');
var jsxRuntime = require('react/jsx-runtime');

// src/core/constant.ts
var REMITA_SCRIPT_ID = "remita-inline-sdk";
var REMITA_PRODUCTION_SCRIPT_URL = "https://login.remita.net/payment/v1/remita-pay-inline.bundle.js";
var REMITA_DEMO_SCRIPT_URL = "https://demo.remita.net/payment/v1/remita-pay-inline.bundle.js";
var REMITA_SCRIPT_URL = REMITA_PRODUCTION_SCRIPT_URL;
var REMITA_ENGINE = "RmPaymentEngine";

// src/utils/once.ts
var promise = null;
function getPromise() {
  return promise;
}
function setPromise(value) {
  promise = value;
}
function clearPromise() {
  promise = null;
}

// src/utils/errors.ts
var RemitaError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "RemitaError";
  }
};
var ValidationError = class extends RemitaError {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
};
var ScriptLoadError = class extends RemitaError {
  constructor(message) {
    super(message);
    this.name = "ScriptLoadError";
  }
};
var EngineError = class extends RemitaError {
  constructor(message) {
    super(message);
    this.name = "EngineError";
  }
};

// src/core/loader.ts
function isBrowserEnvironment() {
  return typeof window !== "undefined" && typeof document !== "undefined";
}
function getEngine(win) {
  return win[REMITA_ENGINE];
}
function resolveScriptUrl(options) {
  if (options.scriptUrl) {
    return options.scriptUrl;
  }
  if (options.environment === "demo") {
    return REMITA_DEMO_SCRIPT_URL;
  }
  if (options.environment === "production") {
    return REMITA_PRODUCTION_SCRIPT_URL;
  }
  return REMITA_SCRIPT_URL;
}
function waitForExistingScript(script, timeoutMs, win) {
  if (script.dataset.loaded === "true" && getEngine(win)) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    let timeoutId;
    const onLoad = () => {
      cleanup();
      script.dataset.loaded = "true";
      if (!getEngine(win)) {
        reject(new ScriptLoadError("Remita script loaded but payment engine is unavailable."));
        return;
      }
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new ScriptLoadError("Failed to load Remita script."));
    };
    const cleanup = () => {
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
    script.addEventListener("load", onLoad, { once: true });
    script.addEventListener("error", onError, { once: true });
    timeoutId = setTimeout(() => {
      cleanup();
      reject(new ScriptLoadError(`Timed out waiting for Remita script after ${timeoutMs}ms.`));
    }, timeoutMs);
  });
}
function createAndLoadScript(scriptId, scriptUrl, timeoutMs, nonce) {
  const win = window;
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    let timeoutId;
    script.id = scriptId;
    script.src = scriptUrl;
    script.async = true;
    if (nonce) {
      script.nonce = nonce;
    }
    const onLoad = () => {
      cleanup();
      script.dataset.loaded = "true";
      if (!getEngine(win)) {
        reject(new ScriptLoadError("Remita script loaded but payment engine is unavailable."));
        return;
      }
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new ScriptLoadError("Failed to load Remita script."));
    };
    const cleanup = () => {
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
    script.addEventListener("load", onLoad, { once: true });
    script.addEventListener("error", onError, { once: true });
    timeoutId = setTimeout(() => {
      cleanup();
      script.remove();
      reject(new ScriptLoadError(`Timed out loading Remita script after ${timeoutMs}ms.`));
    }, timeoutMs);
    document.head.appendChild(script);
  });
}
async function loadRemitaScript(options = {}) {
  if (!isBrowserEnvironment()) {
    throw new ScriptLoadError("Remita script loader can only run in a browser environment.");
  }
  const scriptId = options.scriptId ?? REMITA_SCRIPT_ID;
  const scriptUrl = resolveScriptUrl(options);
  const timeoutMs = options.timeoutMs ?? 15e3;
  const win = window;
  if (getEngine(win)) {
    return;
  }
  const inFlight = getPromise();
  if (inFlight) {
    return inFlight;
  }
  const task = (async () => {
    const existingScript = document.getElementById(scriptId);
    if (existingScript) {
      if (existingScript.src && existingScript.src !== scriptUrl) {
        throw new ScriptLoadError(
          `Script with id "${scriptId}" already exists with a different src.`
        );
      }
      await waitForExistingScript(existingScript, timeoutMs, win);
      return;
    }
    await createAndLoadScript(scriptId, scriptUrl, timeoutMs, options.nonce);
  })();
  setPromise(task);
  try {
    await task;
  } catch (error) {
    clearPromise();
    throw error;
  }
}

// src/core/engine.ts
function isBrowserEnvironment2() {
  return typeof window !== "undefined";
}
function getRemitaEngine(win) {
  if (!isBrowserEnvironment2()) {
    throw new EngineError("Remita engine is only available in a browser environment.");
  }
  const targetWindow = win ?? window;
  const engine = targetWindow[REMITA_ENGINE];
  if (!engine || typeof engine.init !== "function") {
    throw new EngineError("Remita payment engine is unavailable on window.");
  }
  return engine;
}
function initRemitaEngine(config, win) {
  const engine = getRemitaEngine(win);
  const rawSession = engine.init(toEnginePaymentConfig(config));
  const openIframe = typeof rawSession.openIframe === "function" ? rawSession.openIframe.bind(rawSession) : typeof rawSession.showPaymentWidget === "function" ? rawSession.showPaymentWidget.bind(rawSession) : void 0;
  if (!openIframe) {
    throw new EngineError("Remita engine returned an invalid payment session.");
  }
  return {
    openIframe,
    ...typeof rawSession.showPaymentWidget === "function" ? { showPaymentWidget: rawSession.showPaymentWidget.bind(rawSession) } : {}
  };
}
function toEnginePaymentConfig(config) {
  const { rrr, extendedData, ...rest } = config;
  const engineExtendedData = {
    ...extendedData ?? {},
    customFields: [
      ...(extendedData?.customFields ?? []).filter((field) => field?.name !== "rrr"),
      {
        name: "rrr",
        value: rrr
      }
    ]
  };
  return {
    ...rest,
    processRrr: true,
    extendedData: engineExtendedData
  };
}

// src/core/validator.ts
function assertNonEmptyString(value, fieldName) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ValidationError(`${fieldName} is required and must be a non-empty string.`);
  }
}
function assertValidTransactionId(value) {
  if (value === void 0) {
    return;
  }
  const isString = typeof value === "string" && value.trim().length > 0;
  const isNumber = typeof value === "number" && Number.isFinite(value);
  if (!isString && !isNumber) {
    throw new ValidationError(
      "transactionId must be a non-empty string or a finite number when provided."
    );
  }
}
function assertValidRrr(value) {
  const isString = typeof value === "string" && value.trim().length > 0;
  const isNumber = typeof value === "number" && Number.isFinite(value);
  if (!isString && !isNumber) {
    throw new ValidationError("rrr is required and must be a non-empty string or a finite number.");
  }
}
function validateRrrConfig(config) {
  assertValidRrr(config.rrr);
}
function validatePaymentConfig(config) {
  if (!config || typeof config !== "object") {
    throw new ValidationError("Payment config is required.");
  }
  assertNonEmptyString(config.key, "key");
  assertValidRrr(config.rrr);
  assertValidTransactionId(config.transactionId);
  validateRrrConfig(config);
  return config;
}

// src/core/payment.ts
async function startRemitaPayment(config, options = {}) {
  validatePaymentConfig(config);
  await loadRemitaScript(options);
  const session = initRemitaEngine(config);
  const open = () => {
    if (typeof session.showPaymentWidget === "function") {
      session.showPaymentWidget();
      return;
    }
    session.openIframe();
  };
  if (options.autoOpen !== false) {
    open();
  }
  return {
    open,
    session
  };
}
function useRemitaInline(defaultOptions = {}) {
  const [isLoading, setIsLoading] = react.useState(false);
  const [error, setError] = react.useState(null);
  const pay = react.useCallback(
    async (config, options = {}) => {
      setIsLoading(true);
      setError(null);
      try {
        await startRemitaPayment(config, {
          ...defaultOptions,
          ...options
        });
      } catch (err) {
        const nextError = err instanceof Error ? err : new Error("Payment initialization failed.");
        setError(nextError);
        throw nextError;
      } finally {
        setIsLoading(false);
      }
    },
    [defaultOptions]
  );
  const reset = react.useCallback(() => {
    setError(null);
  }, []);
  return {
    pay,
    isLoading,
    error,
    reset
  };
}
function RemitaPayButton({
  paymentConfig,
  paymentOptions,
  onPaymentStart,
  onPaymentError,
  onClick,
  loadingText = "Processing...",
  disabled,
  children,
  ...props
}) {
  const { pay, isLoading } = useRemitaInline();
  const handleClick = react.useCallback(
    async (event) => {
      onClick?.(event);
      if (event.defaultPrevented || isLoading) {
        return;
      }
      onPaymentStart?.();
      try {
        await pay(paymentConfig, paymentOptions);
      } catch (error) {
        if (onPaymentError) {
          onPaymentError(error instanceof Error ? error : new Error("Payment failed."));
        }
      }
    },
    [isLoading, onClick, onPaymentError, onPaymentStart, pay, paymentConfig, paymentOptions]
  );
  return /* @__PURE__ */ jsxRuntime.jsx(
    "button",
    {
      type: "button",
      ...props,
      disabled: disabled || isLoading,
      onClick: handleClick,
      children: isLoading ? loadingText : children ?? "Pay with Remita"
    }
  );
}

exports.REMITA_DEMO_SCRIPT_URL = REMITA_DEMO_SCRIPT_URL;
exports.REMITA_PRODUCTION_SCRIPT_URL = REMITA_PRODUCTION_SCRIPT_URL;
exports.RemitaPayButton = RemitaPayButton;
exports.getRemitaEngine = getRemitaEngine;
exports.initRemitaEngine = initRemitaEngine;
exports.loadRemitaScript = loadRemitaScript;
exports.startRemitaPayment = startRemitaPayment;
exports.toEnginePaymentConfig = toEnginePaymentConfig;
exports.useRemitaInline = useRemitaInline;
exports.validatePaymentConfig = validatePaymentConfig;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map