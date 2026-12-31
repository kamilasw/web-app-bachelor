import { ApiError } from './errors.ts';
import type {
	SegmentationRequest,
	UpdateRunRequest,
} from './types/segmentation.ts';
import type { AgglomerativeParameters } from './types/ml.ts';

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

function validateRunNumber(
	value: unknown,
	field: string,
	min: number,
	options: {
		integer?: boolean;
		exclusive?: boolean;
	} = {},
): number {
	if (
		typeof value !== 'number' ||
		!Number.isFinite(value) ||
		(options.integer && !Number.isInteger(value)) ||
		(options.exclusive ? value <= min : value < min)
	) {
		invalidInput(
			`${field} must be ${options.integer ? 'an integer' : 'a number'} ${
				options.exclusive ? 'greater than' : 'at least'
			} ${min}.`,
		);
	}

	return value;
}

function validateRunFields(
	value: Record<string, unknown>,
	allowed: readonly string[],
): void {
	for (const field of Object.keys(value)) {
		if (!allowed.includes(field)) {
			invalidInput(`Unexpected field: ${field}.`);
		}
	}
}

export function validateSegmentationRequest(
	body: Record<string, unknown>,
): SegmentationRequest {
	validateRunFields(body, ['name', 'algorithm', 'parameters']);
	const name = validateName(body.name);

	const algorithm = validateEnum(
		body.algorithm,
		['kmeans', 'dbscan', 'agglomerative', 'gmm'] as const,
		'Algorithm',
	);

	if (
		!body.parameters ||
		typeof body.parameters !== 'object' ||
		Array.isArray(body.parameters)
	) {
		invalidInput('Invalid clustering parameters.');
	}
	const parameters = body.parameters as Record<string, unknown>;

	switch (algorithm) {
		case 'kmeans':
		case 'gmm':
			validateRunFields(parameters, ['n_clusters']);

			return {
				name,
				algorithm,
				parameters: {
					n_clusters: validateRunNumber(
						parameters.n_clusters,
						'n_clusters',
						2,
						{ integer: true },
					),
				},
			};

		case 'dbscan':
			validateRunFields(parameters, ['eps', 'min_samples', 'metric']);

			return {
				name,
				algorithm,
				parameters: {
					eps: validateRunNumber(parameters.eps, 'eps', 0, { exclusive: true }),
					min_samples: validateRunNumber(
						parameters.min_samples,
						'min_samples',
						1,
						{ integer: true },
					),
					metric: validateEnum(
						parameters.metric,
						['euclidean', 'manhattan', 'cosine'] as const,
						'Metric',
					),
				},
			};

		case 'agglomerative': {
			validateRunFields(parameters, [
				'n_clusters',
				'distance_threshold',
				'linkage',
				'metric',
			]);

			const config: AgglomerativeParameters = {
				linkage: validateEnum(
					parameters.linkage,
					['single', 'complete', 'average', 'ward'] as const,
					'Linkage',
				),
				metric: validateEnum(
					parameters.metric,
					['euclidean', 'manhattan', 'cosine'] as const,
					'Metric',
				),
			};

			if (parameters.n_clusters !== undefined) {
				config.n_clusters =
					parameters.n_clusters === null
						? null
						: validateRunNumber(parameters.n_clusters, 'n_clusters', 2, {
								integer: true,
							});
			}

			if (parameters.distance_threshold !== undefined) {
				config.distance_threshold =
					parameters.distance_threshold === null
						? null
						: validateRunNumber(
								parameters.distance_threshold,
								'distance_threshold',
								0,
							);
			}

			return {
				name,
				algorithm,
				parameters: config,
			};
		}
	}
}

export function validateUpdateRunRequest(
	body: Record<string, unknown>,
): UpdateRunRequest {
	if (Object.keys(body).some((key) => key !== 'name')) {
		invalidInput('Only the run name can be updated.');
	}

	return {
		name: validateName(body.name),
	};
}
