import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { createTestingPinia } from '@pinia/testing';
import RegisterView from '../RegisterView.vue';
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

describe('RegisterView', () => {
    it('renders correctly', () => {
        const wrapper = mount(RegisterView, {
            global: {
                plugins: [createTestingPinia()],
            },
        });
        expect(wrapper.find('h2').text()).toBe('Create Account');

        // Check inputs existence
        expect(wrapper.find('input#firstname').exists()).toBe(true);
        expect(wrapper.find('input#lastname').exists()).toBe(true);
        expect(wrapper.find('input#username').exists()).toBe(true);
        expect(wrapper.find('input#password').exists()).toBe(true);

        // Verify username input type is text (not email)
        expect(wrapper.find('input#username').attributes('type')).toBe('text');
    });

    it('submits form with all fields', async () => {
        const wrapper = mount(RegisterView, {
            global: {
                plugins: [createTestingPinia()],
            },
        });

        const authStore = useAuthStore();
        const registerSpy = vi.spyOn(authStore, 'register');

        await wrapper.find('input#firstname').setValue('John');
        await wrapper.find('input#lastname').setValue('Doe');
        await wrapper.find('input#username').setValue('johndoe');
        await wrapper.find('input#password').setValue('password123');

        await wrapper.find('form').trigger('submit.prevent');

        expect(registerSpy).toHaveBeenCalledWith({
            firstName: 'John',
            lastName: 'Doe',
            username: 'johndoe',
            password: 'password123',
        });
    });

    it('navigates to login on link click', async () => {
        const wrapper = mount(RegisterView, {
            global: {
                plugins: [createTestingPinia()],
            },
        });

        await wrapper.find('button.text-purple-600').trigger('click');
        expect(pushMock).toHaveBeenCalledWith('/login');
    });
});
