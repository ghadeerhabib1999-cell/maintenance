import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import { FastifyInstance } from 'fastify';
import { logger } from '../utils/logger.js';
import { TokenPayload } from '@maintenance/shared';

declare module 'fastify' {
  interface FastifyInstance {
    io: SocketIOServer;
  }
}

interface SocketData {
  user: TokenPayload;
}

export function setupSocketIO(
  httpServer: HttpServer,
  app: FastifyInstance
): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      credentials: true,
    },
    path: '/socket.io',
  });

  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = app.jwt.verify<TokenPayload>(token);
      (socket as Socket & { data: SocketData }).data.user = decoded;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: Socket & { data: SocketData }) => {
    logger.info(`Client connected: ${socket.data.user.email}`);

    // Subscribe to sensor updates
    socket.on('subscribe:sensors', (data: { sensorIds: number[] }) => {
      data.sensorIds.forEach((id) => {
        socket.join(`sensor:${id}`);
        logger.debug(`${socket.data.user.email} subscribed to sensor:${id}`);
      });
    });

    // Unsubscribe from sensor updates
    socket.on('unsubscribe:sensors', (data: { sensorIds: number[] }) => {
      data.sensorIds.forEach((id) => {
        socket.leave(`sensor:${id}`);
        logger.debug(`${socket.data.user.email} unsubscribed from sensor:${id}`);
      });
    });

    // Subscribe to all alarms
    socket.on('subscribe:alarms', () => {
      socket.join('alarms');
      logger.debug(`${socket.data.user.email} subscribed to alarms`);
    });

    // Unsubscribe from alarms
    socket.on('unsubscribe:alarms', () => {
      socket.leave('alarms');
      logger.debug(`${socket.data.user.email} unsubscribed from alarms`);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      logger.info(`Client disconnected: ${socket.data.user.email}`);
    });
  });

  return io;
}

// Helper functions to emit events
export function emitSensorData(
  io: SocketIOServer,
  sensorId: number,
  data: { value: number; timestamp: Date }
): void {
  io.to(`sensor:${sensorId}`).emit('sensor:data', {
    sensorId,
    value: data.value,
    timestamp: data.timestamp.toISOString(),
  });
}

export function emitAlarmTriggered(
  io: SocketIOServer,
  alarm: {
    id: number;
    sensorId: number;
    type: string;
    triggerValue: number;
    startTime: Date;
  }
): void {
  io.to('alarms').emit('alarm:triggered', {
    id: alarm.id,
    sensorId: alarm.sensorId,
    type: alarm.type,
    triggerValue: alarm.triggerValue,
    startTime: alarm.startTime.toISOString(),
  });
}

export function emitAlarmResolved(
  io: SocketIOServer,
  alarm: {
    id: number;
    sensorId: number;
    type: string;
    resolveValue: number;
    resolveTime: Date;
    durationMs: number;
  }
): void {
  io.to('alarms').emit('alarm:resolved', {
    id: alarm.id,
    sensorId: alarm.sensorId,
    type: alarm.type,
    resolveValue: alarm.resolveValue,
    resolveTime: alarm.resolveTime.toISOString(),
    durationMs: alarm.durationMs,
  });
}

export function emitMqttStatus(
  io: SocketIOServer,
  status: {
    status: string;
    configId: number | null;
    configName: string | null;
  }
): void {
  io.emit('mqtt:status', status);
}

export function emitTaskUpdated(
  io: SocketIOServer,
  task: { id: number; status: string }
): void {
  io.emit('task:updated', task);
}
