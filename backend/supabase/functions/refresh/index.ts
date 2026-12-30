import { createApi } from '../_shared/http.ts';
import { ApiError } from '../_shared/errors.ts';
import {
	getRefreshToken,
	setRefreshToken,
	clearRefreshToken,
} from '../_shared/cookies.ts';
import {
	authService,
	toSessionResponse,
} from '../_shared/services/authService.ts';

const app = createApi('refresh');

app.post('/', async (context) => {
	const refreshToken = getRefreshToken(context);

	if (!refreshToken) {
		throw new ApiError(401, 'INVALID_SESSION', 'Refresh token is missing.');
	}

	try {
		const session = await authService.refresh(refreshToken);

		setRefreshToken(context, session.refresh_token);

		return context.json(toSessionResponse(session));
	} catch (error) {
		if (error instanceof ApiError && error.status === 401) {
			clearRefreshToken(context);
		}

		throw error;
	}
});

export default {
	fetch: app.fetch,
};
