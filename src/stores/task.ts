import { defineStore } from 'pinia';
import api from '../api';
import type { Task } from '../models/Task';
import type { Page } from '../models/Page';


interface TaskState {
    tasks: Task[];
    totalItems: number;
    totalPages: number;
    currentPage: number;
    loading: boolean;
}

export const useTaskStore = defineStore('task', {
    state: (): TaskState => ({
        tasks: [],
        totalItems: 0,
        totalPages: 0,
        currentPage: 0,
        loading: false,
    }),
    actions: {
        async fetchTasks(page: number = 0, size: number = 10, status?: string, search?: string) {
            this.loading = true;
            try {
                const params: any = { page, size };
                if (status) params.status = status;
                if (search) params.search = search;

                const response = await api.get<Page<Task>>('/tasks', { params });
                this.tasks = response.data.content;
                this.totalItems = response.data.totalElements;
                this.totalPages = response.data.totalPages;
                this.currentPage = response.data.number;
            } catch (error) {
                console.error('Failed to fetch tasks:', error);
            } finally {
                this.loading = false;
            }
        },
        async createTask(task: Task) {
            try {
                const response = await api.post('/tasks', task);
                this.tasks.push(response.data);
            } catch (error) {
                console.error('Failed to create task:', error);
                throw error;
            }
        },
        async updateTask(id: number, task: Partial<Task>) {
            try {
                const response = await api.put(`/tasks/${id}`, task);
                const index = this.tasks.findIndex(t => t.id === id);
                if (index !== -1) {
                    this.tasks[index] = response.data;
                }
            } catch (error) {
                console.error('Failed to update task:', error);
                throw error;
            }
        },
        async deleteTask(id: number) {
            try {
                await api.delete(`/tasks/${id}`);
                this.tasks = this.tasks.filter(t => t.id !== id);
            } catch (error) {
                console.error('Failed to delete task:', error);
                throw error;
            }
        },
    },
});
