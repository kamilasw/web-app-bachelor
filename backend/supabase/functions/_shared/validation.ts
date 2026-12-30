import { ApiError } from './errors.ts';

function invalidInput(message: string): never {
	throw new ApiError(400, 'INVALID_INPUT', message);
}

export function validateString(value: unknown, field: string): string {
	if (typeof value !== 'string' || value.length === 0) {
		invalidInput(`${field} is required.`);
	}

	return value;
}

export function validateName(value: unknown): string {
	const name = validateString(value, 'Name').trim();

	if (!name || [...name].length > 100) {
		invalidInput('Name must contain 1–100 characters.');
	}

	return name;
}

export function validateEmail(value: unknown): string {
	const email = validateString(value, 'Email').trim();

	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		invalidInput('Invalid email address.');
	}

	return email;
}

export function validatePassword(value: unknown): string {
	const password = validateString(value, 'Password');

	if (password.length < 8) {
		invalidInput('Password must contain at least 8 characters.');
	}

	return password;
}

export function validateUuid(value: unknown, field: string): string {
	const uuid = validateString(value, field);

	const pattern =
		/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

	if (!pattern.test(uuid)) {
		invalidInput(`${field} must be a valid UUID.`);
	}

	return uuid;
}

export function validateEnum<T extends string>(
	value: unknown,
	allowedValues: readonly T[],
	field: string,
): T {
	const match = allowedValues.find((option) => option === value);

	if (match === undefined) {
		invalidInput(`Invalid ${field}.`);
	}

	return match;
}
