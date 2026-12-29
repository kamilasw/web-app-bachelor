import { createApi, readBody } from '../_shared/http.ts';
import {
	validateEmail,
	validateName,
	validatePassword,
} from '../_shared/validation.ts';
import { setRefreshToken } from '../_shared/cookies.ts';
import {
	authService,
	toSessionResponse,
} from '../_shared/services/authService.ts';

const app = createApi('register');

app.post('/', async (context) => {
	const body = await readBody(context);

	const session = await authService.register({
		email: validateEmail(body.email),
		name: validateName(body.name),
		password: validatePassword(body.password),
	});

	setRefreshToken(context, session.refresh_token);

	return context.json(toSessionResponse(session), 201);
});

export default {
	fetch: app.fetch,
};
