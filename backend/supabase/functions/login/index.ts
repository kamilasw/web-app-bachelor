import { createApi, readBody } from '../_shared/http.ts';
import { validateEmail, validatePassword } from '../_shared/validation.ts';
import { setRefreshToken } from '../_shared/cookies.ts';
import {
	authService,
	toSessionResponse,
} from '../_shared/services/authService.ts';

const app = createApi('login');

app.post('/', async (context) => {
	const body = await readBody(context);

	const session = await authService.login({
		email: validateEmail(body.email),
		password: validatePassword(body.password),
	});

	setRefreshToken(context, session.refresh_token);

	return context.json(toSessionResponse(session));
});

export default {
	fetch: app.fetch,
};
