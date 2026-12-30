import { createAdminSupabaseClient } from '../supabaseClient.ts';
import { mlService } from './mlService.ts';
import { ApiError } from '../errors.ts';

const BUCKET = 'user-data';
const FILE_PATH = 'user_data.json';

export const featureService = {
	async initialize(): Promise<'created' | 'exists'> {
		const supabase = createAdminSupabaseClient();
		const bucket = supabase.storage.from(BUCKET);

		const { data: files, error: listError } = await bucket.list('', {
			search: FILE_PATH,
		});

		if (listError) {
			console.error(listError.message);

			throw new ApiError(
				500,
				'FEATURES_STORAGE_READ_FAILED',
				'Unable to inspect customer features storage.',
			);
		}

		if (files.some((file) => file.name === FILE_PATH && file.id !== null)) {
			return 'exists';
		}

		const features = await mlService.getFeatures();

		const file = new Blob([JSON.stringify(features)], {
			type: 'application/json',
		});

		const { error: uploadError } = await bucket.upload(FILE_PATH, file, {
			contentType: 'application/json',
			upsert: false,
		});

		if (uploadError) {
			console.error(uploadError.message);

			throw new ApiError(
				500,
				'FEATURES_STORAGE_WRITE_FAILED',
				'Unable to store customer features.',
			);
		}

		return 'created';
	},
};
