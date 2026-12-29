import type { createSupabaseClient } from '../supabaseClient.ts';

export interface LoginRequest {
	email: string;
	password: string;
}

export interface RegisterRequest {
	name: string;
	email: string;
	password: string;
}

export interface ChangePasswordRequest {
	currentPassword: string;
	newPassword: string;
}

export interface SessionResponse {
	accessToken: string;
	expiresAt: number;
}

export interface AuthUser {
	id: string;
	email: string;
}

export interface Client {
	client_id: string;
	name: string;
}

export interface UpdateClientRequest {
	name: string;
}

export interface Account {
	client: Client;
	user: AuthUser;
}

export interface AuthContext {
	supabase: ReturnType<typeof createSupabaseClient>;
	user: AuthUser;
	accessToken: string;
}

export type AuthEnv = {
	Variables: {
		auth: AuthContext;
	};
};
