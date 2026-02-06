import { setActivePinia, createPinia } from 'pinia'
import { useTaskStore } from '../task'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import api from '../../api'

vi.mock('../../api', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
        interceptors: {
            request: { use: vi.fn() },
            response: { use: vi.fn() }
        }
    }
}))

describe('Task Store', () => {
    beforeEach(() => {
        setActivePinia(createPinia())
    })

    it('fetchTasks updates state correctly', async () => {
        const store = useTaskStore()
        const mockResponse = {
            data: {
                content: [{ id: 1, title: 'Test Task', status: 'TODO' }],
                totalElements: 1,
                totalPages: 1,
                number: 0
            }
        }
        // @ts-ignore
        api.get.mockResolvedValue(mockResponse)

        await store.fetchTasks(0, 10, 'TODO', 'test')

        // Verify API call arguments
        // @ts-ignore
        expect(api.get).toHaveBeenCalledWith('/tasks', {
            params: { page: 0, size: 10, status: 'TODO', search: 'test' }
        })

        expect(store.tasks.length).toBe(1)
        expect(store.totalItems).toBe(1)
        expect(store.tasks[0]?.title).toBe('Test Task')
    })
})
