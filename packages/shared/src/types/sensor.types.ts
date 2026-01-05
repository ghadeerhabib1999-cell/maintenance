export enum DataType {
  ANALOG = 'ANALOG',
  DIGITAL = 'DIGITAL',
}

export interface Sector {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  machines?: Machine[];
}

export interface Machine {
  id: number;
  sectorId: number;
  name: string;
  description: string | null;
  location: string | null;
  serialNumber: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  sector?: Sector;
  sensors?: Sensor[];
}

export interface Sensor {
  id: number;
  machineId: number;
  name: string;
  mqttTopic: string;
  dataType: DataType;
  unit: string | null;
  warningOn: number | null;
  warningOff: number | null;
  criticalOn: number | null;
  criticalOff: number | null;
  normalState: boolean | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  machine?: Machine;
}

export interface SensorData {
  id: number;
  sensorId: number;
  value: number;
  timestamp: Date;
}

export interface SensorReading {
  sensorId: number;
  value: number;
  timestamp: Date;
  mqttTopic: string;
}

// DTOs
export interface CreateSectorDto {
  name: string;
  description?: string;
}

export interface UpdateSectorDto {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface CreateMachineDto {
  sectorId: number;
  name: string;
  description?: string;
  location?: string;
  serialNumber?: string;
}

export interface UpdateMachineDto {
  sectorId?: number;
  name?: string;
  description?: string;
  location?: string;
  serialNumber?: string;
  isActive?: boolean;
}

export interface CreateSensorDto {
  machineId: number;
  name: string;
  mqttTopic: string;
  dataType: DataType;
  unit?: string;
  warningOn?: number;
  warningOff?: number;
  criticalOn?: number;
  criticalOff?: number;
  normalState?: boolean;
}

export interface UpdateSensorDto {
  machineId?: number;
  name?: string;
  mqttTopic?: string;
  dataType?: DataType;
  unit?: string;
  warningOn?: number | null;
  warningOff?: number | null;
  criticalOn?: number | null;
  criticalOff?: number | null;
  normalState?: boolean | null;
  isActive?: boolean;
}
