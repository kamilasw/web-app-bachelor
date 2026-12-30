import type {
	AuthContext,
	Client,
	UpdateClientRequest,
} from '../types/auth.ts';
import { ApiError } from '../errors.ts';

export const clientService = {
	async getProfile({ supabase, user }: AuthContext): Promise<Client> {
		const { data, error } = await supabase
			.from('clients')
			.select('client_id, name')
			.eq('client_id', user.id)
			.maybeSingle();

		if (error) {
			throw new ApiError(
				500,
				'PROFILE_READ_FAILED',
				'Unable to retrieve the client profile.',
			);
		}

		if (!data) {
			throw new ApiError(404, 'CLIENT_NOT_FOUND', 'Client profile not found.');
		}

		return data;
	},

	async updateProfile(
		{ supabase, user }: AuthContext,
		{ name }: UpdateClientRequest,
	): Promise<Client> {
		const { data, error } = await supabase
			.from('clients')
			.update({ name })
			.eq('client_id', user.id)
			.select('client_id, name')
			.maybeSingle();

		if (error) {
			throw new ApiError(
				500,
				'PROFILE_UPDATE_FAILED',
				'Unable to update the client profile.',
			);
		}

		if (!data) {
			throw new ApiError(404, 'CLIENT_NOT_FOUND', 'Client profile not found.');
		}

		return data;
	},
};
