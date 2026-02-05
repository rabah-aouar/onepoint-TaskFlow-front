import { defineStore } from 'pinia';
import api from '../api';

export interface Task {
    id?: number;
    title: string;
    description: string;
    status: 'TODO' | 'DOING' | 'DONE';
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    dueDate?: string;
    createdAt?: string;
    updatedAt?: string;
}

interface TaskState {
    tasks: Task[];
    loading: boolean;
}

export const useTaskStore = defineStore('task', {
    state: (): TaskState => ({
        tasks: [],
        loading: false,
    }),
    actions: {
        async fetchTasks() {
            this.loading = true;
            try {
                const response = await api.get('/tasks');
                this.tasks = response.data;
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
