import { createAdminSupabaseClient } from '../supabaseClient.ts';
import { mlService } from './mlService.ts';
import { ApiError } from '../errors.ts';
import { SegmentationRequest, SegmentationRun } from '../types/segmentation.ts';
import { AuthContext } from '../types/auth.ts';

const BUCKET = 'segmentation-runs';

export const segmentationService = {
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
};
