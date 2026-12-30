import { Context, type Env, Hono } from './dependencies.ts';
import { ApiError } from './errors.ts';

export function createApi<E extends Env = Env>(name: string) {
	const app = new Hono<E>({
		strict: false,
	}).basePath(`/${name}`);

	const origins = (Deno.env.get('APP_ORIGINS') ?? '')
		.split(',')
		.map((origin) => origin.trim());

	app.use('*', async (context, next) => {
		context.header('Cache-Control', 'no-store');
		const isReadOnly = ['GET', 'HEAD', 'OPTIONS'].includes(context.req.method);
		const origin = context.req.header('Origin');

		if (!isReadOnly && (!origin || !origins.includes(origin))) {
			throw new ApiError(
				403,
				'INVALID_ORIGIN',
				'Request origin is not allowed.',
			);
		}

		await next();
	});

	app.onError((error, context) => {
		if (error instanceof ApiError) {
			return context.json(
				{
					code: error.code,
					message: error.message,
				},
				error.status,
			);
		}

		console.error('Unhandled API error:', error.name);

		return context.json(
			{
				code: 'INTERNAL_ERROR',
				message: 'An unexpected error occurred.',
			},
			500,
		);
	});

	app.notFound((context) =>
		context.json(
			{
				code: 'NOT_FOUND',
				message: 'Endpoint not found.',
			},
			404,
		),
	);

	return app;
}

export async function readBody(
	context: Context,
): Promise<Record<string, unknown>> {
	const body: unknown = await context.req.json().catch(() => null);

	if (!body || typeof body !== 'object' || Array.isArray(body)) {
		throw new ApiError(400, 'INVALID_INPUT', 'Expected a valid JSON object.');
	}

	return body as Record<string, unknown>;
}
