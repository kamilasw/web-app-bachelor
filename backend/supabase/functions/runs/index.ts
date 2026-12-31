import { createApi, readBody } from '../_shared/http.ts';
import type { AuthEnv } from '../_shared/types/auth.ts';
import { requireAuth } from '../_shared/services/requireAuth.ts';
import { segmentationService } from '../_shared/services/segmentationService.ts';
import {
	validateSegmentationRequest,
	validateUpdateRunRequest,
	validateUuid,
} from '../_shared/validation.ts';

const app = createApi<AuthEnv>('runs');

app.use('*', requireAuth);

app.get('/', async (context) => {
	const runs = await segmentationService.getRuns(context.get('auth'));

	return context.json(runs);
});

app.post('/', async (context) => {
	const auth = context.get('auth');

	const body = await readBody(context);
	const request = validateSegmentationRequest(body);

	const run = await segmentationService.createRun(auth, request);

	return context.json(run, 201);
});

app.get('/algorithms', (context) => {
	return context.json(segmentationService.getAlgorithms());
});

app.get('/:runId', async (context) => {
	const runId = validateUuid(context.req.param('runId'), 'Run ID');

	const run = await segmentationService.getRun(context.get('auth'), runId);

	return context.json(run);
});

app.get('/:runId/result', async (context) => {
	const runId = validateUuid(context.req.param('runId'), 'Run ID');

	const result = await segmentationService.getResult(
		context.get('auth'),
		runId,
	);

	return new Response(result, {
		headers: {
			'Content-Type': 'application/json',
			'Cache-Control': 'no-store',
		},
	});
});

app.patch('/:runId', async (context) => {
	const runId = validateUuid(context.req.param('runId'), 'Run ID');

	const body = await readBody(context);

	const run = await segmentationService.updateRun(
		context.get('auth'),
		runId,
		validateUpdateRunRequest(body),
	);

	return context.json(run);
});

app.delete('/:runId', async (context) => {
	const runId = validateUuid(context.req.param('runId'), 'Run ID');

	await segmentationService.deleteRun(context.get('auth'), runId);

	return context.body(null, 204);
});

export default {
	fetch: app.fetch,
};
