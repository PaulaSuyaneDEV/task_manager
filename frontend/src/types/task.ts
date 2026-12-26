export type TaskStatus = "PENDING" | "IN_PROGRESS" | "DONE";

export interface Task {
  id: number;
  title: string;
  description?: string | null;
  status: TaskStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface TaskRequest {
  title: string;
  description?: string;
  status: TaskStatus;
}

export interface ApiErrorResponse {
  message?: string;
  fieldErrors?: Record<string, string>;
}