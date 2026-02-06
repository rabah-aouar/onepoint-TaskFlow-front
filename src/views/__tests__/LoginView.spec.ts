import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import LoginView from '../LoginView.vue';
import { useAuthStore } from '../../stores/auth';

// Mock router
const pushMock = vi.fn();
vi.mock('vue-router', async (importOriginal) => {
    const actual = await importOriginal<typeof import('vue-router')>()
    return {
        ...actual,
        useRouter: () => ({
            push: pushMock,
        }),
    }
});

describe('LoginView', () => {
    it('renders correctly', () => {
        const wrapper = mount(LoginView, {
            global: {
                plugins: [createTestingPinia()],
            },
        });
        expect(wrapper.find('h2').text()).toBe('Welcome Back');
        expect(wrapper.find('input#username').exists()).toBe(true);
        expect(wrapper.find('input#password').exists()).toBe(true);
    });

    it('submits form with username and password', async () => {
        const wrapper = mount(LoginView, {
            global: {
                plugins: [createTestingPinia()],
            },
        });

        const authStore = useAuthStore();

        await wrapper.find('input#username').setValue('testuser');
        await wrapper.find('input#password').setValue('password123');
        await wrapper.find('form').trigger('submit.prevent');

        expect(authStore.login).toHaveBeenCalledWith({
            username: 'testuser',
            password: 'password123',
        });
    });

    it('navigates to register on link click', async () => {
        const wrapper = mount(LoginView, {
            global: {
                plugins: [createTestingPinia()],
            },
        });

        await wrapper.find('button.text-indigo-600').trigger('click');
        expect(pushMock).toHaveBeenCalledWith('/register');
    });
});
