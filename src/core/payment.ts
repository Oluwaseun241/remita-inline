import { initRemitaEngine } from "./engine";
import { loadRemitaScript } from "./loader";
import { validatePaymentConfig } from "./validator";
import type { RemitaEngineSession, RemitaPaymentConfig } from "../types";
import type { RemitaLibraryOptions, RemitaOpenOptions } from "../types/public";

export type RemitaStartPaymentOptions = RemitaLibraryOptions & RemitaOpenOptions;

export interface RemitaPaymentSession {
	open: () => void;
	session: RemitaEngineSession;
}

export async function startRemitaPayment(
	config: RemitaPaymentConfig,
	options: RemitaStartPaymentOptions = {},
): Promise<RemitaPaymentSession> {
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
		session,
	};
}
