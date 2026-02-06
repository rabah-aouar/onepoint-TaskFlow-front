import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import TaskListView from '../views/TaskListView.vue';
import { useAuthStore } from '../stores/auth';

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            redirect: '/tasks',
        },
        {
            path: '/login',
            name: 'login',
            component: LoginView,
        },
        {
            path: '/register',
            name: 'register',
            component: RegisterView,
        },
        {
            path: '/tasks',
            name: 'tasks',
            component: TaskListView,
            meta: { requiresAuth: true },
        },
    ],
});

router.beforeEach(async (to, _from, next) => {
    const authStore = useAuthStore();

    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        await authStore.checkAuth();
        if (authStore.isAuthenticated) {
            next();
        } else {
            next('/login');
        }
    } else if ((to.name === 'login' || to.name === 'register') && !authStore.isAuthenticated) {
        await authStore.checkAuth();
        if (authStore.isAuthenticated) {
            next('/tasks');
        } else {
            next();
        }
    } else {
        next();
    }
});

export default router;
