export interface Page<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    size: number;
    number: number; // current page index (0-based)
}

export interface PageRequest {
    page: number;
    size: number;
    sort?: string[];
}
