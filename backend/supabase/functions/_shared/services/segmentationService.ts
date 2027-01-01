import { createAdminSupabaseClient } from '../supabaseClient.ts';
import { mlService } from './mlService.ts';
import { ApiError } from '../errors.ts';
import {
	SegmentationRequest,
	SegmentationRun,
	UpdateRunRequest,
} from '../types/segmentation.ts';
import { AuthContext } from '../types/auth.ts';
import { algorithms } from '../types/algorithms.ts';

const BUCKET = 'segmentation-runs';

function getFilepath(clientId: string, runId: string): string {
	return `runs/${clientId}/${runId}.json`;
}

function requireRun(run: SegmentationRun | null): SegmentationRun {
	if (!run) {
		throw new ApiError(404, 'RUN_NOT_FOUND', 'Segmentation run not found.');
	}

	return run;
}

async function getRun(
	{ supabase, user }: AuthContext,
	runId: string,
): Promise<SegmentationRun> {
	const { data, error } = await supabase
		.from('runs')
		.select('*')
		.eq('client_id', user.id)
		.eq('run_id', runId)
		.maybeSingle();

	if (error) {
		console.error(error.message);

		throw new ApiError(
			500,
			'RUN_READ_FAILED',
			'Unable to retrieve the segmentation run.',
		);
	}

	return requireRun(data);
}

export const segmentationService = {
	getAlgorithms() {
		return algorithms;
	},
	async createRun(
		{ user }: AuthContext,
		{ name, ...configuration }: SegmentationRequest,
	): Promise<SegmentationRun> {
		const supabase = createAdminSupabaseClient();
		const result = await mlService.runClustering(configuration);

		const runId = crypto.randomUUID();
		const filepath = `runs/${user.id}/${runId}.json`;

		const run: SegmentationRun = {
			run_id: runId,
			client_id: user.id,
			algorithm: configuration.algorithm,
			name,
			filepath,
		};

		const bucket = supabase.storage.from(BUCKET);

		const file = new Blob([JSON.stringify(result)], {
			type: 'application/json',
		});

		const { error: uploadError } = await bucket.upload(filepath, file, {
			contentType: 'application/json',
			upsert: false,
		});

		if (uploadError) {
			console.error(uploadError.message);

			throw new ApiError(
				500,
				'RUN_STORAGE_FAILED',
				'Unable to store segmentation results.',
			);
		}

		const { error: insertError } = await supabase.from('runs').insert(run);

		if (insertError) {
			console.error(runId, insertError.message);

			if (/^(22|23|42)[0-9A-Z]{3}$/.test(insertError.code)) {
				const { error: cleanupError } = await bucket.remove([filepath]);

				if (cleanupError) {
					console.error(cleanupError.message);
				}
			}

			throw new ApiError(
				500,
				'RUN_CREATION_FAILED',
				'Unable to create the segmentation run.',
			);
		}

		return run;
	},
	async getRuns({ supabase, user }: AuthContext): Promise<SegmentationRun[]> {
		const { data, error } = await supabase
			.from('runs')
			.select('*')
			.eq('client_id', user.id)
			.order('name');

		if (error) {
			console.error(error.message);

			throw new ApiError(
				500,
				'RUNS_READ_FAILED',
				'Unable to retrieve segmentation runs.',
			);
		}

		return data;
	},
	getRun,
	async getResult(auth: AuthContext, runId: string): Promise<Blob> {
		const run = await getRun(auth, runId);

		if (!run.filepath) {
			throw new ApiError(
				404,
				'RUN_RESULT_NOT_FOUND',
				'Segmentation results are not available.',
			);
		}

		const filepath = getFilepath(auth.user.id, run.run_id);

		if (run.filepath !== filepath) {
			throw new ApiError(
				500,
				'INVALID_RUN_FILEPATH',
				'Unable to retrieve segmentation results.',
			);
		}

		const supabase = createAdminSupabaseClient();

		const { data, error } = await supabase.storage
			.from(BUCKET)
			.download(filepath);

		if (error || !data) {
			console.error(error?.message);

			throw new ApiError(
				500,
				'RUN_RESULT_READ_FAILED',
				'Unable to retrieve segmentation results.',
			);
		}

		return data;
	},
	async updateRun(
		{ user }: AuthContext,
		runId: string,
		{ name }: UpdateRunRequest,
	): Promise<SegmentationRun> {
		const supabase = createAdminSupabaseClient();

		const { data, error } = await supabase
			.from('runs')
			.update({ name })
			.eq('client_id', user.id)
			.eq('run_id', runId)
			.select('*')
			.maybeSingle();

		if (error) {
			console.error(error.message);

			throw new ApiError(
				500,
				'RUN_UPDATE_FAILED',
				'Unable to update the segmentation run.',
			);
		}

		return requireRun(data);
	},
	async deleteRun({ user }: AuthContext, runId: string): Promise<void> {
		const supabase = createAdminSupabaseClient();

		const { data, error } = await supabase
			.from('runs')
			.delete()
			.eq('client_id', user.id)
			.eq('run_id', runId)
			.select('*')
			.maybeSingle();

		if (error) {
			console.error(error.message);

			throw new ApiError(
				500,
				'RUN_DELETION_FAILED',
				'Unable to delete the segmentation run.',
			);
		}

		const run = requireRun(data);

		if (!run.filepath) {
			return;
		}

		const filepath = getFilepath(user.id, run.run_id);

		if (run.filepath !== filepath) {
			throw new ApiError(
				500,
				'INVALID_RUN_FILEPATH',
				'The run was deleted, but its result file path is invalid.',
			);
		}

		const { error: storageError } = await supabase.storage
			.from(BUCKET)
			.remove([filepath]);

		if (storageError) {
			console.error(filepath, storageError.message);

			throw new ApiError(
				500,
				'RUN_RESULT_DELETION_FAILED',
				'The run was deleted, but its result file could not be removed.',
			);
		}
	},
};
