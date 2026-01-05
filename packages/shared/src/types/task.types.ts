import { User } from './user.types';
import { Machine } from './sensor.types';

export enum TaskStatus {
  PENDING = 'PENDING',
  ON_PROGRESS = 'ON_PROGRESS',
  DONE = 'DONE',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export interface Task {
  id: number;
  machineId: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assignedToId: number | null;
  createdById: number;
  finalFindings: string | null;
  dueDate: Date | null;
  startedAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  machine?: Machine;
  assignedTo?: User | null;
  createdBy?: User;
  comments?: TaskComment[];
}

export interface TaskComment {
  id: number;
  taskId: number;
  userId: number;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  user?: User;
}

// DTOs
export interface CreateTaskDto {
  machineId: number;
  title: string;
  description?: string;
  priority?: TaskPriority;
  assignedToId?: number;
  dueDate?: Date;
}

export interface UpdateTaskDto {
  machineId?: number;
  title?: string;
  description?: string;
  priority?: TaskPriority;
  assignedToId?: number | null;
  dueDate?: Date | null;
}

export interface UpdateTaskStatusDto {
  status: TaskStatus;
}

export interface UpdateFindingsDto {
  finalFindings: string;
}

export interface CreateCommentDto {
  content: string;
}

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  machineId?: number;
  sectorId?: number;
  assignedToId?: number;
  createdById?: number;
  page?: number;
  limit?: number;
}
