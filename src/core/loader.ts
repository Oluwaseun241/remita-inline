import {
	REMITA_DEMO_SCRIPT_URL,
	REMITA_ENGINE,
	REMITA_PRODUCTION_SCRIPT_URL,
	REMITA_SCRIPT_ID,
	REMITA_SCRIPT_URL,
} from "./constant";
import { clearPromise, getPromise, setPromise } from "../utils/once";
import { ScriptLoadError } from "../utils/errors";
import type { RemitaGlobalWindow } from "../types";
import type { RemitaLibraryOptions } from "../types/public";

function isBrowserEnvironment(): boolean {
	return typeof window !== "undefined" && typeof document !== "undefined";
}

function getEngine(win: RemitaGlobalWindow): unknown {
	return win[REMITA_ENGINE as keyof RemitaGlobalWindow];
}

function resolveScriptUrl(options: RemitaLibraryOptions): string {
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

function waitForExistingScript(
	script: HTMLScriptElement,
	timeoutMs: number,
	win: RemitaGlobalWindow,
): Promise<void> {
	if (script.dataset.loaded === "true" && getEngine(win)) {
		return Promise.resolve();
	}

	return new Promise<void>((resolve, reject) => {
		let timeoutId: ReturnType<typeof setTimeout> | undefined;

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

function createAndLoadScript(
	scriptId: string,
	scriptUrl: string,
	timeoutMs: number,
	nonce?: string,
): Promise<void> {
	const win = window as RemitaGlobalWindow;

	return new Promise<void>((resolve, reject) => {
		const script = document.createElement("script");
		let timeoutId: ReturnType<typeof setTimeout> | undefined;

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

export async function loadRemitaScript(options: RemitaLibraryOptions = {}): Promise<void> {
	if (!isBrowserEnvironment()) {
		throw new ScriptLoadError("Remita script loader can only run in a browser environment.");
	}

	const scriptId = options.scriptId ?? REMITA_SCRIPT_ID;
	const scriptUrl = resolveScriptUrl(options);
	const timeoutMs = options.timeoutMs ?? 15000;
	const win = window as RemitaGlobalWindow;

	if (getEngine(win)) {
		return;
	}

	const inFlight = getPromise();
	if (inFlight) {
		return inFlight;
	}

	const task = (async () => {
		const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null;

		if (existingScript) {
			if (existingScript.src && existingScript.src !== scriptUrl) {
				throw new ScriptLoadError(
					`Script with id \"${scriptId}\" already exists with a different src.`,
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
