import type { MiddlewareHandler } from '../dependencies.ts';
import type { AuthEnv } from '../types/auth.ts';
import { createSupabaseClient } from '../supabaseClient.ts';
import { ApiError, handleAuthError } from '../errors.ts';

export const requireAuth: MiddlewareHandler<AuthEnv> = async (
	context,
	next,
) => {
	const authorization = context.req.header('Authorization');
	const accessToken = authorization?.match(/^Bearer (\S+)$/i)?.[1];

	if (!accessToken) {
		throw new ApiError(401, 'UNAUTHORIZED', 'Access token is required.');
	}

	const supabase = createSupabaseClient(accessToken);

	const {
		data: { user },
		error,
	} = await supabase.auth.getUser(accessToken);

	if (error) {
		handleAuthError(
			error,
			new ApiError(401, 'UNAUTHORIZED', 'Invalid access token.'),
		);
	}
	if (!user) {
		throw new ApiError(401, 'UNAUTHORIZED', 'User is not authenticated.');
	}

	if (!user.email) {
		throw new ApiError(403, 'EMAIL_REQUIRED', 'An email address is required.');
	}

	context.set('auth', {
		supabase,
		accessToken,
		user: {
			id: user.id,
			email: user.email,
		},
	});

	await next();
};
