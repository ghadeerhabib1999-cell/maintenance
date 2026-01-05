import { Sensor } from './sensor.types';

export enum WidgetType {
  LINE_GRAPH = 'LINE_GRAPH',
  NUMERICAL_BOX = 'NUMERICAL_BOX',
  GAUGE = 'GAUGE',
}

export interface GridPosition {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DashboardLayout {
  id: number;
  userId: number;
  name: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
  widgets?: DashboardWidget[];
}

export interface DashboardWidget {
  id: number;
  layoutId: number;
  sensorId: number | null;
  type: WidgetType;
  title: string;
  configJson: WidgetConfig | null;
  gridPosition: GridPosition;
  createdAt: Date;
  updatedAt: Date;
  sensor?: Sensor | null;
}

export interface WidgetConfig {
  // Line graph specific
  timeRange?: '1h' | '6h' | '24h' | '7d' | '30d';
  showLegend?: boolean;
  lineColor?: string;

  // Gauge specific
  minValue?: number;
  maxValue?: number;
  warningThreshold?: number;
  criticalThreshold?: number;

  // Numerical box specific
  decimalPlaces?: number;
  showTrend?: boolean;

  // Common
  refreshInterval?: number; // seconds
}

// DTOs
export interface CreateLayoutDto {
  name: string;
  isDefault?: boolean;
}

export interface UpdateLayoutDto {
  name?: string;
  isDefault?: boolean;
}

export interface CreateWidgetDto {
  sensorId?: number;
  type: WidgetType;
  title: string;
  configJson?: WidgetConfig;
  gridPosition: GridPosition;
}

export interface UpdateWidgetDto {
  sensorId?: number | null;
  type?: WidgetType;
  title?: string;
  configJson?: WidgetConfig;
  gridPosition?: GridPosition;
}

export interface UpdateLayoutPositionsDto {
  widgets: Array<{
    id: number;
    gridPosition: GridPosition;
  }>;
}
