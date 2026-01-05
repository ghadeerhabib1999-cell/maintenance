import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { config } from './config/index.js';
import { logger } from './utils/logger.js';

// Import routes
import { authRoutes } from './modules/auth/auth.routes.js';
import { usersRoutes } from './modules/users/users.routes.js';
import { sectorsRoutes } from './modules/sectors/sectors.routes.js';
import { machinesRoutes } from './modules/machines/machines.routes.js';
import { sensorsRoutes } from './modules/sensors/sensors.routes.js';
import { alarmsRoutes } from './modules/alarms/alarms.routes.js';
import { tasksRoutes } from './modules/tasks/tasks.routes.js';
import { dashboardRoutes } from './modules/dashboard/dashboard.routes.js';
import { mqttRoutes } from './modules/mqtt/mqtt.routes.js';

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: logger,
  });

  // Register CORS
  await app.register(cors, {
    origin: config.cors.origin,
    credentials: true,
  });

  // Register JWT
  await app.register(jwt, {
    secret: config.jwt.secret,
  });

  // Decorate request with user
  app.decorateRequest('user', null);

  // Health check
  app.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // Register API routes
  await app.register(authRoutes, { prefix: '/api/auth' });
  await app.register(usersRoutes, { prefix: '/api/users' });
  await app.register(sectorsRoutes, { prefix: '/api/sectors' });
  await app.register(machinesRoutes, { prefix: '/api/machines' });
  await app.register(sensorsRoutes, { prefix: '/api/sensors' });
  await app.register(alarmsRoutes, { prefix: '/api/alarms' });
  await app.register(tasksRoutes, { prefix: '/api/tasks' });
  await app.register(dashboardRoutes, { prefix: '/api/dashboard' });
  await app.register(mqttRoutes, { prefix: '/api/mqtt' });

  // Global error handler
  app.setErrorHandler((error, request, reply) => {
    logger.error(error);

    const statusCode = error.statusCode || 500;
    const message = statusCode === 500 ? 'Internal Server Error' : error.message;

    reply.status(statusCode).send({
      success: false,
      error: message,
      statusCode,
    });
  });

  return app;
}
