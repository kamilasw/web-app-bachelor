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
	session: string;
	expiresAt: number;
}

export interface AuthUser {
	id: string;
	email: string | null;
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
