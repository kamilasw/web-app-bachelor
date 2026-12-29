import { createApi, readBody } from '../_shared/http.ts';
import type { Account, AuthEnv } from '../_shared/types/auth.ts';
import { requireAuth } from '../_shared/services/requireAuth.ts';
import { authService } from '../_shared/services/authService.ts';
import { clientService } from '../_shared/services/clientService.ts';
import { validateName, validatePassword } from '../_shared/validation.ts';
import { clearRefreshToken } from '../_shared/cookies.ts';
import { ApiError } from '../_shared/errors.ts';

const app = createApi<AuthEnv>('account');

app.use('*', requireAuth);

app.get('/session', async (context) => {
	const auth = context.get('auth');

	const account: Account = {
		user: auth.user,
		client: await clientService.getProfile(auth),
	};

	return context.json(account);
});

app.patch('/profile', async (context) => {
	const auth = context.get('auth');
	const body = await readBody(context);

	const client = await clientService.updateProfile(auth, {
		name: validateName(body.name),
	});

	return context.json(client);
});

app.patch('/password', async (context) => {
	const { user } = context.get('auth');
	const body = await readBody(context);

	try {
		await authService.changePassword(user, {
			currentPassword: validatePassword(body.currentPassword),
			newPassword: validatePassword(body.newPassword),
		});
	} catch (error) {
		if (
			error instanceof ApiError &&
			error.code === 'PASSWORD_CHANGED_REAUTHENTICATE'
		) {
			clearRefreshToken(context);
		}

		throw error;
	}

	clearRefreshToken(context);

	return context.body(null, 204);
});

app.post('/logout', async (context) => {
	const { accessToken } = context.get('auth');

	await authService.logout(accessToken);

	clearRefreshToken(context);

	return context.body(null, 204);
});

export default {
	fetch: app.fetch,
};
