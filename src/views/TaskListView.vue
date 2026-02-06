<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useTaskStore } from '../stores/task';
import type { Task } from '../models/Task';
import { PlusIcon, TrashIcon, PencilIcon, MagnifyingGlassIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/vue/24/outline';

const authStore = useAuthStore();
const taskStore = useTaskStore();

const searchQuery = ref('');
const showModal = ref(false);
const editingTask = ref<Task | null>(null);
const filterStatus = ref<string>('ALL');

const taskForm = ref<Task>({
  title: '',
  description: '',
  status: 'TODO',
  priority: 'MEDIUM',
  dueDate: '',
});

const loadTasks = async (page = 0) => {
  const status = filterStatus.value === 'ALL' ? undefined : filterStatus.value;
  await taskStore.fetchTasks(page, 10, status, searchQuery.value);
};

onMounted(() => {
  loadTasks();
});

watch(filterStatus, () => {
  loadTasks(0);
});

let searchTimeout: ReturnType<typeof setTimeout>;
watch(searchQuery, () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    loadTasks(0);
  }, 300);
});

const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < taskStore.totalPages) {
        loadTasks(newPage);
    }
};


const openCreateModal = () => {
  editingTask.value = null;
  taskForm.value = {
    title: '',
    description: '',
    status: 'TODO',
    priority: 'MEDIUM',
    dueDate: '',
  };
  showModal.value = true;
};

const openEditModal = (task: Task) => {
  editingTask.value = task;
  taskForm.value = { ...task };
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  editingTask.value = null;
};

const handleSubmit = async () => {
  try {
    // Convert date-only format (YYYY-MM-DD) to LocalDateTime format (YYYY-MM-DDTHH:MM:SS)
    const taskData = { ...taskForm.value };
    if (taskData.dueDate && taskData.dueDate.length === 10) {
      // If date is in format "2026-02-05", convert to "2026-02-05T00:00:00"
      taskData.dueDate = `${taskData.dueDate}T00:00:00`;
    }
    
    if (editingTask.value && editingTask.value.id) {
      await taskStore.updateTask(editingTask.value.id, taskData);
    } else {
      await taskStore.createTask(taskData);
    }
    closeModal();
    // Reload tasks to refresh the list (removes tasks that no longer match filter)
    await loadTasks(taskStore.currentPage);
  } catch (error) {
    console.error('Failed to save task:', error);
  }
};

const handleDelete = async (id: number) => {
  if (confirm('Are you sure you want to delete this task?')) {
    await taskStore.deleteTask(id);
  }
};

const handleLogout = () => {
  authStore.logout();
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'TODO': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    case 'DOING': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
    case 'DONE': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'LOW': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    case 'MEDIUM': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
    case 'HIGH': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    default: return 'bg-gray-100 text-gray-800';
  }
};
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
    <!-- Navigation Bar -->
    <nav class="bg-white dark:bg-gray-800 shadow-md">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <h1 class="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              TaskFlow
            </h1>
          </div>
          <div class="flex items-center space-x-4">
            <button @click="openCreateModal"
              class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors">
              <PlusIcon class="h-5 w-5 mr-2" />
              New Task
            </button>
            <button @click="handleLogout"
              class="px-4 py-2 rounded-md text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="py-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Search Bar -->
        <div class="mb-6 flex justify-center">
            <div class="relative w-full max-w-lg">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MagnifyingGlassIcon class="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <input v-model="searchQuery" type="text"
                    class="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-white dark:bg-gray-700 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900 dark:text-white"
                    placeholder="Search tasks..." />
            </div>
        </div>

        <!-- Filter Tabs -->
        <div class="mb-6">
          <div class="border-b border-gray-200 dark:border-gray-700">
            <nav class="-mb-px flex space-x-8">
              <button @click="filterStatus = 'ALL'"
                :class="[filterStatus === 'ALL' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300', 'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors']">
                All Tasks
              </button>
              <button @click="filterStatus = 'TODO'"
                :class="[filterStatus === 'TODO' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300', 'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors']">
                To Do
              </button>
              <button @click="filterStatus = 'DOING'"
                :class="[filterStatus === 'DOING' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300', 'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors']">
                In Progress
              </button>
              <button @click="filterStatus = 'DONE'"
                :class="[filterStatus === 'DONE' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300', 'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors']">
                Done
              </button>
            </nav>
          </div>
        </div>

        <!-- Task List -->
        <div v-if="taskStore.loading" class="text-center py-12">
          <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>

        <div v-else-if="taskStore.tasks.length === 0" class="text-center py-12">
          <p class="text-gray-500 dark:text-gray-400 text-lg">No tasks found.</p>
        </div>

        <div v-else class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div v-for="task in taskStore.tasks" :key="task.id"
            class="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-200 dark:border-gray-700">
            <div class="flex justify-between items-start mb-3">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">{{ task.title }}</h3>
              <div class="flex space-x-2">
                <button @click="openEditModal(task)"
                  class="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  <PencilIcon class="h-5 w-5" />
                </button>
                <button @click="handleDelete(task.id!)"
                  class="text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  <TrashIcon class="h-5 w-5" />
                </button>
              </div>
            </div>
            <p class="text-gray-600 dark:text-gray-300 text-sm mb-4">{{ task.description }}</p>
            <div class="flex flex-wrap gap-2">
              <span :class="getStatusColor(task.status)" class="px-2 py-1 rounded-full text-xs font-medium">
                {{ task.status }}
              </span>
              <span :class="getPriorityColor(task.priority)" class="px-2 py-1 rounded-full text-xs font-medium">
                {{ task.priority }}
              </span>
            </div>
            <div v-if="task.dueDate" class="mt-3 text-xs text-gray-500 dark:text-gray-400">
              Due: {{ new Date(task.dueDate).toLocaleDateString() }}
            </div>
          </div>
        </div>
        <!-- Pagination -->
        <div v-if="taskStore.totalPages > 1" class="mt-6 flex justify-center items-center space-x-4">
            <button @click="handlePageChange(taskStore.currentPage - 1)" :disabled="taskStore.currentPage === 0"
                class="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                <ChevronLeftIcon class="h-5 w-5 text-gray-600 dark:text-gray-300" />
            </button>

            <span class="text-sm text-gray-700 dark:text-gray-300">
                Page {{ taskStore.currentPage + 1 }} of {{ taskStore.totalPages }}
            </span>

            <button @click="handlePageChange(taskStore.currentPage + 1)"
                :disabled="taskStore.currentPage >= taskStore.totalPages - 1"
                class="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                <ChevronRightIcon class="h-5 w-5 text-gray-600 dark:text-gray-300" />
            </button>
        </div>
      </div>
    </main>

    <!-- Modal -->
    <div v-if="showModal" class="fixed z-50 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog"
      aria-modal="true">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity z-40" aria-hidden="true"
          @click="closeModal"></div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div
          class="relative z-50 inline-block align-bottom bg-white dark:bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form @submit.prevent="handleSubmit">
            <div class="bg-white dark:bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-4">
                {{ editingTask ? 'Edit Task' : 'Create New Task' }}
              </h3>
              <div class="space-y-4">
                <div>
                  <label for="title" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                  <input v-model="taskForm.title" type="text" id="title" required
                    class="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-white px-3 py-2">
                </div>
                <div>
                  <label for="description"
                    class="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                  <textarea v-model="taskForm.description" id="description" rows="3"
                    class="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-white px-3 py-2"></textarea>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label for="status" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                    <select v-model="taskForm.status" id="status"
                      class="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-white px-3 py-2">
                      <option value="TODO">To Do</option>
                      <option value="DOING">In Progress</option>
                      <option value="DONE">Done</option>
                    </select>
                  </div>
                  <div>
                    <label for="priority"
                      class="block text-sm font-medium text-gray-700 dark:text-gray-300">Priority</label>
                    <select v-model="taskForm.priority" id="priority"
                      class="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-white px-3 py-2">
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label for="dueDate" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Due
                    Date</label>
                  <input v-model="taskForm.dueDate" type="date" id="dueDate"
                    class="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-white px-3 py-2">
                </div>
              </div>
            </div>
            <div class="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button type="submit"
                class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm transition-colors">
                {{ editingTask ? 'Update' : 'Create' }}
              </button>
              <button type="button" @click="closeModal"
                class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-800 text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
