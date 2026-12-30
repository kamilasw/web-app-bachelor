import { supabase } from '../lib/supabase';

export const authService = {
	async register(name: string, email: string, password: string) {
		const { data, error } = await supabase.auth.signUp({
			email,
			password,
			options: {
				data: {
					name: name.trim(),
				},
			},
		});

		if (error) throw error;
		return data;
	},
	async login(email: string, password: string) {
		const { data, error } = await supabase.auth.signInWithPassword({
			email,
			password,
		});

		if (error) throw error;
		return data;
	},

	async logout() {
		const { error } = await supabase.auth.signOut({
			scope: 'local',
		});
		if (error) throw error;
	},
	async changePassword(currentPassword: string, newPassword: string) {
		const { error } = await supabase.auth.updateUser({
			current_password: currentPassword,
			password: newPassword,
		});

		if (error) throw error;
	},
};
