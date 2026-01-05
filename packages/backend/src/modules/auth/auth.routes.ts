import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { AuthService } from './auth.service.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const refreshSchema = z.object({
  refreshToken: z.string(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6),
});

export async function authRoutes(app: FastifyInstance): Promise<void> {
  const authService = new AuthService(app);

  // Login
  app.post('/login', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = loginSchema.parse(request.body);
      const result = await authService.login(body.email, body.password);

      return reply.send({
        success: true,
        data: result,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      return reply.status(401).send({
        success: false,
        error: message,
      });
    }
  });

  // Refresh token
  app.post('/refresh', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = refreshSchema.parse(request.body);
      const result = await authService.refresh(body.refreshToken);

      return reply.send({
        success: true,
        data: result,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Refresh failed';
      return reply.status(401).send({
        success: false,
        error: message,
      });
    }
  });

  // Logout
  app.post(
    '/logout',
    { preHandler: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const body = refreshSchema.parse(request.body);
        await authService.logout(body.refreshToken);

        return reply.send({
          success: true,
          message: 'Logged out successfully',
        });
      } catch {
        return reply.send({
          success: true,
          message: 'Logged out successfully',
        });
      }
    }
  );

  // Get current user
  app.get(
    '/me',
    { preHandler: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        if (!request.user) {
          return reply.status(401).send({
            success: false,
            error: 'Not authenticated',
          });
        }

        const user = await authService.getMe(request.user.userId);

        return reply.send({
          success: true,
          data: user,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to get user';
        return reply.status(400).send({
          success: false,
          error: message,
        });
      }
    }
  );

  // Change password
  app.put(
    '/change-password',
    { preHandler: [authenticate] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        if (!request.user) {
          return reply.status(401).send({
            success: false,
            error: 'Not authenticated',
          });
        }

        const body = changePasswordSchema.parse(request.body);
        await authService.changePassword(
          request.user.userId,
          body.currentPassword,
          body.newPassword
        );

        return reply.send({
          success: true,
          message: 'Password changed successfully',
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to change password';
        return reply.status(400).send({
          success: false,
          error: message,
        });
      }
    }
  );
}
