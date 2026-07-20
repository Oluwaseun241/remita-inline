import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadRemitaScript } from "../core/loader";
import { clearPromise } from "../utils/once";
import { ScriptLoadError } from "../utils/errors";

const SCRIPT_ID = "remita-test-script";
const SCRIPT_URL = "https://example.com/remita.js";

function setMockEngine() {
  (window as Window & { RmPaymentEngine?: unknown }).RmPaymentEngine = {
    init: vi.fn(),
  };
}

describe("loadRemitaScript", () => {
  beforeEach(() => {
    clearPromise();
    delete (window as Window & { RmPaymentEngine?: unknown }).RmPaymentEngine;
    document.head.innerHTML = "";
  });

  it("resolves immediately when engine already exists", async () => {
    setMockEngine();

    await expect(loadRemitaScript({ scriptId: SCRIPT_ID, scriptUrl: SCRIPT_URL })).resolves.toBeUndefined();

    expect(document.getElementById(SCRIPT_ID)).toBeNull();
  });

  it("injects script and resolves on load", async () => {
    const promise = loadRemitaScript({
      scriptId: SCRIPT_ID,
      scriptUrl: SCRIPT_URL,
      timeoutMs: 1000,
      nonce: "test-nonce",
    });

    const script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    expect(script).not.toBeNull();
    expect(script?.nonce).toBe("test-nonce");

    setMockEngine();
    script?.dispatchEvent(new Event("load"));

    await expect(promise).resolves.toBeUndefined();
    expect(script?.dataset.loaded).toBe("true");
  });

  it("throws when script id exists with a different source", async () => {
    const existingScript = document.createElement("script");
    existingScript.id = SCRIPT_ID;
    existingScript.src = "https://example.com/other.js";
    document.head.appendChild(existingScript);

    await expect(loadRemitaScript({ scriptId: SCRIPT_ID, scriptUrl: SCRIPT_URL })).rejects.toThrow(
      ScriptLoadError,
    );
  });

  it("clears in-flight promise after failure so next attempt can succeed", async () => {
    const first = loadRemitaScript({ scriptId: SCRIPT_ID, scriptUrl: SCRIPT_URL, timeoutMs: 1000 });
    const script = document.getElementById(SCRIPT_ID) as HTMLScriptElement;

    script.dispatchEvent(new Event("error"));
    await expect(first).rejects.toThrow(ScriptLoadError);

    const second = loadRemitaScript({ scriptId: SCRIPT_ID, scriptUrl: SCRIPT_URL, timeoutMs: 1000 });
    setMockEngine();
    script.dispatchEvent(new Event("load"));

    await expect(second).resolves.toBeUndefined();
  });
});
