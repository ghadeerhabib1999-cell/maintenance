import { Sensor } from './sensor.types';

export enum AlarmType {
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL',
}

export enum AlarmStatus {
  ACTIVE = 'ACTIVE',
  RESOLVED = 'RESOLVED',
}

export interface Alarm {
  id: number;
  sensorId: number;
  type: AlarmType;
  status: AlarmStatus;
  triggerValue: number;
  resolveValue: number | null;
  startTime: Date;
  resolveTime: Date | null;
  durationMs: number | null;
  acknowledged: boolean;
  acknowledgedAt: Date | null;
  sensor?: Sensor;
}

export interface ActiveAlarm extends Alarm {
  sensor: Sensor & {
    machine: {
      id: number;
      name: string;
      sector: {
        id: number;
        name: string;
      };
    };
  };
  timeSinceActivation: number; // milliseconds
}

export interface AlarmHistoryFilters {
  sensorId?: number;
  machineId?: number;
  sectorId?: number;
  type?: AlarmType;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}

export interface AlarmEvent {
  type: AlarmType;
  action: 'TRIGGER' | 'RESOLVE';
  value: number;
  sensorId: number;
  timestamp: Date;
}

export interface AlarmState {
  warningActive: boolean;
  criticalActive: boolean;
  currentWarningAlarmId: number | null;
  currentCriticalAlarmId: number | null;
}
