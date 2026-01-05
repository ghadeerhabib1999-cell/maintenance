export interface MqttBrokerConfig {
  id: number;
  name: string;
  host: string;
  port: number;
  wsPort: number | null;
  username: string | null;
  password: string | null;
  useTls: boolean;
  clientId: string | null;
  keepAlive: number;
  cleanSession: boolean;
  isActive: boolean;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateMqttConfigDto {
  name: string;
  host: string;
  port?: number;
  wsPort?: number;
  username?: string;
  password?: string;
  useTls?: boolean;
  clientId?: string;
  keepAlive?: number;
  cleanSession?: boolean;
  isDefault?: boolean;
}

export interface UpdateMqttConfigDto {
  name?: string;
  host?: string;
  port?: number;
  wsPort?: number;
  username?: string | null;
  password?: string | null;
  useTls?: boolean;
  clientId?: string | null;
  keepAlive?: number;
  cleanSession?: boolean;
  isActive?: boolean;
  isDefault?: boolean;
}

export enum MqttConnectionStatus {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  RECONNECTING = 'RECONNECTING',
  ERROR = 'ERROR',
}

export interface MqttStatus {
  status: MqttConnectionStatus;
  configId: number | null;
  configName: string | null;
  connectedAt: Date | null;
  lastError: string | null;
  subscribedTopics: string[];
}

export interface MqttMessage {
  topic: string;
  payload: string | Buffer;
  timestamp: Date;
}
