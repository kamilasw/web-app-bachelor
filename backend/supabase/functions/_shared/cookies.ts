import { Context, deleteCookie, getCookie, setCookie } from './dependencies.ts';

const REFRESH_COOKIE = 'app_refresh';

const cookieOptions = {
	httpOnly: true,
	secure: Deno.env.get('APP_COOKIE_SECURE') !== 'false',
	sameSite: 'Strict' as const,
	path: '/api/auth',
};

export function getRefreshToken(context: Context) {
	return getCookie(context, REFRESH_COOKIE);
}

export function setRefreshToken(context: Context, refreshToken: string) {
	setCookie(context, REFRESH_COOKIE, refreshToken, {
		...cookieOptions,
		maxAge: 60 * 60 * 24 * 7,
	});
}

export function clearRefreshToken(context: Context) {
	deleteCookie(context, REFRESH_COOKIE, cookieOptions);
}
