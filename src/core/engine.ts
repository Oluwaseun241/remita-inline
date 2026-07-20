import { REMITA_ENGINE } from "./constant";
import { EngineError } from "../utils/errors";
import type { RemitaExtendedData } from "../types";
import type {
	RemitaEngine,
	RemitaEnginePaymentConfig,
	RemitaEngineSession,
	RemitaGlobalWindow,
	RemitaPaymentConfig,
} from "../types";

function isBrowserEnvironment(): boolean {
	return typeof window !== "undefined";
}

export function getRemitaEngine(win?: RemitaGlobalWindow): RemitaEngine {
	if (!isBrowserEnvironment()) {
		throw new EngineError("Remita engine is only available in a browser environment.");
	}

	const targetWindow = win ?? (window as RemitaGlobalWindow);
	const engine = targetWindow[REMITA_ENGINE as keyof RemitaGlobalWindow] as RemitaEngine | undefined;

	if (!engine || typeof engine.init !== "function") {
		throw new EngineError("Remita payment engine is unavailable on window.");
	}

	return engine;
}

export function initRemitaEngine(
	config: RemitaPaymentConfig,
	win?: RemitaGlobalWindow,
): RemitaEngineSession {
	const engine = getRemitaEngine(win);
	const rawSession = engine.init(toEnginePaymentConfig(config)) as RemitaEngineSession & {
		showPaymentWidget?: () => void;
	};

	const openIframe =
		typeof rawSession.openIframe === "function"
			? rawSession.openIframe.bind(rawSession)
			: typeof rawSession.showPaymentWidget === "function"
				? rawSession.showPaymentWidget.bind(rawSession)
				: undefined;

	if (!openIframe) {
		throw new EngineError("Remita engine returned an invalid payment session.");
	}

	return {
		openIframe,
		...(typeof rawSession.showPaymentWidget === "function"
			? { showPaymentWidget: rawSession.showPaymentWidget.bind(rawSession) }
			: {}),
	};
}

export function toEnginePaymentConfig(
	config: RemitaPaymentConfig,
): RemitaEnginePaymentConfig {
	const { rrr, extendedData, ...rest } = config;
	const engineExtendedData: RemitaExtendedData = {
		...(extendedData ?? {}),
		customFields: [
			...((extendedData?.customFields ?? []).filter((field) => field?.name !== "rrr")),
			{
				name: "rrr",
				value: rrr,
			},
		],
	};

	return {
		...rest,
		processRrr: true,
		extendedData: engineExtendedData,
	};
}
