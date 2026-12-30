import type { Session } from '../dependencies.ts';
import { createSupabaseClient } from '../supabaseClient.ts';
import { ApiError, handleAuthError } from '../errors.ts';
import type {
	LoginRequest,
	RegisterRequest,
	ChangePasswordRequest,
	SessionResponse,
	AuthUser,
} from '../types/auth.ts';

export const authService = {
	async login({ email, password }: LoginRequest): Promise<Session> {
		const supabase = createSupabaseClient();

		const { data, error } = await supabase.auth.signInWithPassword({
			email,
			password,
		});

		if (error) {
			handleAuthError(
				error,
				new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.'),
			);
		}

		if (!data.session) {
			throw new ApiError(
				500,
				'SESSION_CREATION_FAILED',
				'Unable to establish a session.',
			);
		}

		return data.session;
	},

	async register({ name, email, password }: RegisterRequest): Promise<Session> {
		const supabase = createSupabaseClient();

		const { data, error } = await supabase.auth.signUp({
			email,
			password,
			options: {
				data: { name },
			},
		});

		if (error) {
			handleAuthError(
				error,
				new ApiError(
					400,
					'REGISTRATION_FAILED',
					'Unable to register the account.',
				),
			);
		}

		if (!data.session) {
			throw new ApiError(
				500,
				'SESSION_CREATION_FAILED',
				'Unable to establish a session.',
			);
		}

		return data.session;
	},

	async refresh(refreshToken: string): Promise<Session> {
		const supabase = createSupabaseClient();

		const { data, error } = await supabase.auth.refreshSession({
			refresh_token: refreshToken,
		});

		if (error) {
			handleAuthError(
				error,
				new ApiError(
					401,
					'INVALID_SESSION',
					'Session is invalid or has expired.',
				),
			);
		}

		if (!data.session) {
			throw new ApiError(
				401,
				'INVALID_SESSION',
				'Unable to refresh the session.',
			);
		}

		return data.session;
	},

	async logout(accessToken: string): Promise<void> {
		const supabase = createSupabaseClient(accessToken);

		const { error } = await supabase.auth.admin.signOut(accessToken, 'local');

		if (error) {
			handleAuthError(
				error,
				new ApiError(500, 'LOGOUT_FAILED', 'Unable to terminate the session.'),
			);
		}
	},

	async changePassword(
		user: AuthUser,
		{ currentPassword, newPassword }: ChangePasswordRequest,
	): Promise<void> {
		const supabase = createSupabaseClient();

		const { data, error } = await supabase.auth.signInWithPassword({
			email: user.email,
			password: currentPassword,
		});

		if (error) {
			handleAuthError(
				error,
				new ApiError(401, 'INVALID_PASSWORD', 'Current password is incorrect.'),
			);
		}

		if (!data.session || data.user?.id !== user.id) {
			await supabase.auth.signOut({ scope: 'local' });

			throw new ApiError(
				401,
				'INVALID_SESSION',
				'Unable to authenticate the user.',
			);
		}

		const { error: updateError } = await supabase.auth.updateUser({
			password: newPassword,
			current_password: currentPassword,
		});

		if (updateError) {
			await supabase.auth.signOut({ scope: 'local' });

			handleAuthError(
				updateError,
				new ApiError(
					400,
					'PASSWORD_UPDATE_FAILED',
					'Unable to change the password.',
				),
			);
		}

		const { error: logoutError } = await supabase.auth.signOut({
			scope: 'global',
		});

		if (logoutError) {
			throw new ApiError(
				503,
				'PASSWORD_CHANGED_REAUTHENTICATE',
				'Password changed, but session revocation failed. Log in again.',
			);
		}
	},
};

export function toSessionResponse(session: Session): SessionResponse {
	return {
		accessToken: session.access_token,
		expiresAt:
			session.expires_at ?? Math.floor(Date.now() / 1000) + session.expires_in,
	};
}
