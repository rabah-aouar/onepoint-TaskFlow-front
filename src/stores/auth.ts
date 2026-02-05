import { defineStore } from 'pinia';
import api from '../api';
import router from '../router';

interface User {
    id: number;
    username: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
}

export const useAuthStore = defineStore('auth', {
    state: (): AuthState => ({
        user: null,
        token: localStorage.getItem('token'),
        isAuthenticated: !!localStorage.getItem('token'),
    }),
    actions: {
        async register(userData: any) {
            try {
                await api.post('/auth/register', userData);
                await this.login({ username: userData.email, password: userData.password });
            } catch (error) {
                throw error;
            }
        },
        async login(credentials: any) {
            try {
                const response = await api.post('/auth/authenticate', {
                    email: credentials.username,
                    password: credentials.password
                });
                this.token = response.data.token;
                this.isAuthenticated = true;
                localStorage.setItem('token', this.token as string);
                router.push('/tasks');
            } catch (error) {
                throw error;
            }
        },
        logout() {
            this.token = null;
            this.isAuthenticated = false;
            this.user = null;
            localStorage.removeItem('token');
            router.push('/login');
        },
    },
});
