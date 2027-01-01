import { createClient } from './dependencies.ts';

export function createSupabaseClient(accessToken?: string) {
	const url = Deno.env.get('SUPABASE_URL');

	const publishableKeys = JSON.parse(
		Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') ?? '{}',
	);

	const key = publishableKeys.default ?? Deno.env.get('SUPABASE_ANON_KEY');

	if (!url || !key) {
		throw new Error('Missing Supabase config.');
	}

	return createClient(url, key, {
		auth: {
			persistSession: false,
			autoRefreshToken: false,
			detectSessionInUrl: false,
		},
		global: {
			headers: accessToken
				? {
						Authorization: `Bearer ${accessToken}`,
					}
				: {},
		},
	});
}

export type BackendClient = ReturnType<typeof createSupabaseClient>;

export function createAdminSupabaseClient() {
	const url = Deno.env.get('SUPABASE_URL');

	const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');

	const key =
		secretKeys.default ??
		Deno.env.get('SUPABASE_SECRET_KEY') ??
		Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

	if (!url || !key) {
		throw new Error('Missing admin Supabase configuration.');
	}

	return createClient(url, key, {
		auth: {
			persistSession: false,
			autoRefreshToken: false,
			detectSessionInUrl: false,
		},
	});
}
