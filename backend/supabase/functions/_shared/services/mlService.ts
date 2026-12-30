import { ApiError } from '../errors.ts';
import type {
	ClusteringConfiguration,
	ClusteringResult,
	CustomerFeature,
	HealthResponse,
} from '../types/ml.ts';

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function request(
	path: string,
	method: 'GET' | 'POST',
	authenticated: boolean,
	timeoutMs: number,
	body?: ClusteringConfiguration,
): Promise<unknown> {
	const baseUrl = Deno.env.get('ML_API_URL');

	if (!baseUrl) {
		throw new ApiError(
			500,
			'ML_CONFIGURATION_ERROR',
			'ML service URL is missing.',
		);
	}

	const headers = new Headers({
		Accept: 'application/json',
	});

	if (authenticated) {
		const apiKey = Deno.env.get('ML_API_KEY');

		if (!apiKey) {
			throw new ApiError(
				500,
				'ML_CONFIGURATION_ERROR',
				'ML service API key is missing.',
			);
		}

		headers.set('X-API-Key', apiKey);
	}

	if (body) {
		headers.set('Content-Type', 'application/json');
	}

	const signal = AbortSignal.timeout(timeoutMs);

	try {
		const response = await fetch(new URL(path, baseUrl), {
			method,
			headers,
			body: body ? JSON.stringify(body) : undefined,
			signal,
			redirect: 'error',
		});

		if (!response.ok) {
			await response.body?.cancel().catch(() => undefined);

			if (response.status === 401 || response.status === 403) {
				throw new ApiError(
					502,
					'ML_AUTH_FAILED',
					'ML service authentication failed.',
				);
			}

			if (response.status === 422) {
				throw new ApiError(
					422,
					'INVALID_CLUSTERING_CONFIGURATION',
					'Invalid clustering configuration.',
				);
			}

			if (response.status === 503 || response.status === 429) {
				throw new ApiError(
					503,
					'ML_SERVICE_UNAVAILABLE',
					'ML service is temporarily unavailable.',
				);
			}

			throw new ApiError(
				502,
				'ML_REQUEST_FAILED',
				'ML service request failed.',
			);
		}

		return await response.json();
	} catch (error) {
		if (error instanceof ApiError) {
			throw error;
		}

		if (signal.aborted) {
			throw new ApiError(
				504,
				'ML_REQUEST_TIMEOUT',
				'ML service request timed out.',
			);
		}

		if (error instanceof SyntaxError) {
			throw new ApiError(
				502,
				'INVALID_ML_RESPONSE',
				'ML service returned invalid JSON.',
			);
		}

		throw new ApiError(
			503,
			'ML_SERVICE_UNAVAILABLE',
			'Unable to communicate with the ML service.',
		);
	}
}

export const mlService = {
	async getHealth(): Promise<HealthResponse> {
		const data = await request('/health', 'GET', false, 10_000);

		if (
			!isRecord(data) ||
			!Object.values(data).every((value) => typeof value === 'string')
		) {
			throw new ApiError(
				502,
				'INVALID_ML_RESPONSE',
				'Invalid health response.',
			);
		}

		return data as HealthResponse;
	},

	async getFeatures(): Promise<CustomerFeature[]> {
		const data = await request('/v1/features', 'GET', true, 120_000);

		if (
			!Array.isArray(data) ||
			!data.every(
				(item) => isRecord(item) && typeof item.enriched_user_id === 'string',
			)
		) {
			throw new ApiError(
				502,
				'INVALID_ML_RESPONSE',
				'Invalid customer features response.',
			);
		}

		return data as CustomerFeature[];
	},

	async runClustering(
		configuration: ClusteringConfiguration,
	): Promise<ClusteringResult> {
		const data = await request(
			'/v1/clustering/runs',
			'POST',
			true,
			120_000,
			configuration,
		);

		if (
			!isRecord(data) ||
			typeof data.runId !== 'string' ||
			data.algorithm !== configuration.algorithm ||
			!isRecord(data.parameters) ||
			!Array.isArray(data.features) ||
			!isRecord(data.metrics) ||
			!Array.isArray(data.clusters) ||
			!isRecord(data.visualization)
		) {
			throw new ApiError(
				502,
				'INVALID_ML_RESPONSE',
				'Invalid clustering response.',
			);
		}

		return data as unknown as ClusteringResult;
	},
};
