import { defineStore } from 'pinia';
import api from '../api';
import router from '../router';
import type { User } from '../models/User';


interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
}

export const useAuthStore = defineStore('auth', {
    state: (): AuthState => ({
        user: null,
        isAuthenticated: false,
    }),
    actions: {
        async checkAuth() {
            try {
                const response = await api.get('/auth/me');
                this.user = response.data;
                this.isAuthenticated = true;
            } catch (error) {
                this.user = null;
                this.isAuthenticated = false;
            }
        },
        async register(userData: any) {
            try {
                const response = await api.post('/auth/register', {
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    username: userData.username,
                    password: userData.password
                });
                if (response.data.token) {
                    localStorage.setItem('token', response.data.token);
                }
                await this.checkAuth();
                router.push('/tasks');
            } catch (error) {
                throw error;
            }
        },
        async login(credentials: any) {
            try {
                const response = await api.post('/auth/authenticate', {
                    username: credentials.username,
                    password: credentials.password
                });
                if (response.data.token) {
                    localStorage.setItem('token', response.data.token);
                }
                await this.checkAuth();
                router.push('/tasks');
            } catch (error) {
                throw error;
            }
        },
        async logout() {
            try {
                await api.post('/auth/logout');
            } catch (error) {
                console.error('Logout failed', error);
            } finally {
                this.isAuthenticated = false;
                this.user = null;
                localStorage.removeItem('token');
                router.push('/login');
            }
        },
    },
});
