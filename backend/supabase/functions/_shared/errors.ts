import type {
	AuthError,
	ClientErrorStatusCode,
	ServerErrorStatusCode,
} from './dependencies.ts';

export class ApiError extends Error {
	constructor(
		public status: ClientErrorStatusCode | ServerErrorStatusCode,
		public code: string,
		message: string,
	) {
		super(message);
		this.name = 'ApiError';
	}
}

export function handleAuthError(error: AuthError, fallback: ApiError): never {
	if (error.status === 429) {
		throw new ApiError(429, 'RATE_LIMITED', 'Too many requests.');
	}

	if (!error.status || error.status >= 500) {
		throw new ApiError(
			503,
			'AUTH_UNAVAILABLE',
			'Authentication is temporarily unavailable.',
		);
	}

	throw fallback;
}
