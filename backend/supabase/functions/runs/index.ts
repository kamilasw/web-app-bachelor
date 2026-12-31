import { createApi, readBody } from '../_shared/http.ts';
import type { AuthEnv } from '../_shared/types/auth.ts';
import { requireAuth } from '../_shared/services/requireAuth.ts';
import { segmentationService } from '../_shared/services/segmentationService.ts';
import { validateSegmentationRequest } from '../_shared/validation.ts';

const app = createApi<AuthEnv>('runs');

app.use('*', requireAuth);

app.post('/', async (context) => {
	const auth = context.get('auth');

	const body = await readBody(context);
	const request = validateSegmentationRequest(body);

	const run = await segmentationService.createRun(auth, request);

	return context.json(run, 201);
});

export default {
	fetch: app.fetch,
};
