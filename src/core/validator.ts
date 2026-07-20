import { ValidationError } from "../utils/errors";
import type { RemitaPaymentConfig } from "../types";

function assertNonEmptyString(value: unknown, fieldName: string): asserts value is string {
	if (typeof value !== "string" || value.trim().length === 0) {
		throw new ValidationError(`${fieldName} is required and must be a non-empty string.`);
	}
}

function assertFinitePositiveNumber(value: unknown, fieldName: string): asserts value is number {
	if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
		throw new ValidationError(`${fieldName} is required and must be a positive number.`);
	}
}

function assertValidTransactionId(value: unknown): void {
	if (value === undefined) {
		return;
	}

	const isString = typeof value === "string" && value.trim().length > 0;
	const isNumber = typeof value === "number" && Number.isFinite(value);

	if (!isString && !isNumber) {
		throw new ValidationError(
			"transactionId must be a non-empty string or a finite number when provided.",
		);
	}
}

function assertValidRrr(value: unknown): void {
	const isString = typeof value === "string" && value.trim().length > 0;
	const isNumber = typeof value === "number" && Number.isFinite(value);

	if (!isString && !isNumber) {
		throw new ValidationError("rrr is required and must be a non-empty string or a finite number.");
	}
}

function validateRrrConfig(config: RemitaPaymentConfig): void {
	assertValidRrr(config.rrr);
}

export function validatePaymentConfig(config: RemitaPaymentConfig): RemitaPaymentConfig {
	if (!config || typeof config !== "object") {
		throw new ValidationError("Payment config is required.");
	}

	assertNonEmptyString(config.key, "key");
	assertValidRrr(config.rrr);
	assertValidTransactionId(config.transactionId);
	validateRrrConfig(config);

	return config;
}
