export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ApiError {
  statusCode: number;
  error: string;
  message: string;
}

// Socket.IO Events
export interface SocketEvents {
  // Client to Server
  'subscribe:sensors': { sensorIds: number[] };
  'unsubscribe:sensors': { sensorIds: number[] };
  'subscribe:alarms': void;
  'unsubscribe:alarms': void;

  // Server to Client
  'sensor:data': {
    sensorId: number;
    value: number;
    timestamp: string;
  };
  'alarm:triggered': {
    id: number;
    sensorId: number;
    type: string;
    triggerValue: number;
    startTime: string;
  };
  'alarm:resolved': {
    id: number;
    sensorId: number;
    type: string;
    resolveValue: number;
    resolveTime: string;
    durationMs: number;
  };
  'mqtt:status': {
    status: string;
    configId: number | null;
    configName: string | null;
  };
  'task:updated': {
    id: number;
    status: string;
  };
}
