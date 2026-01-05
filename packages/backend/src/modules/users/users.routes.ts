import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '../../config/database.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/rbac.middleware.js';
import { Role } from '@maintenance/shared';

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  role: z.enum(['ADMIN', 'SUPERVISOR', 'TECHNICIAN']),
});

const updateUserSchema = z.object({
  email: z.string().email().optional(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  role: z.enum(['ADMIN', 'SUPERVISOR', 'TECHNICIAN']).optional(),
  isActive: z.boolean().optional(),
});

export async function usersRoutes(app: FastifyInstance): Promise<void> {
  // All routes require authentication and admin role
  app.addHook('preHandler', authenticate);

  // Get all users
  app.get(
    '/',
    { preHandler: [requireRole(Role.ADMIN)] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          isActive: true,
          createdAt: true,
          lastLoginAt: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return reply.send({
        success: true,
        data: users,
      });
    }
  );

  // Get user by ID
  app.get(
    '/:id',
    { preHandler: [requireRole(Role.ADMIN)] },
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const { id } = request.params;

      const user = await prisma.user.findUnique({
        where: { id: parseInt(id) },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          isActive: true,
          createdAt: true,
          lastLoginAt: true,
        },
      });

      if (!user) {
        return reply.status(404).send({
          success: false,
          error: 'User not found',
        });
      }

      return reply.send({
        success: true,
        data: user,
      });
    }
  );

  // Create user
  app.post(
    '/',
    { preHandler: [requireRole(Role.ADMIN)] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const body = createUserSchema.parse(request.body);

        const existingUser = await prisma.user.findUnique({
          where: { email: body.email },
        });

        if (existingUser) {
          return reply.status(400).send({
            success: false,
            error: 'Email already in use',
          });
        }

        const hashedPassword = await bcrypt.hash(body.password, 10);

        const user = await prisma.user.create({
          data: {
            ...body,
            password: hashedPassword,
          },
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            isActive: true,
            createdAt: true,
          },
        });

        return reply.status(201).send({
          success: true,
          data: user,
        });
      } catch (error) {
        if (error instanceof z.ZodError) {
          return reply.status(400).send({
            success: false,
            error: error.errors[0].message,
          });
        }
        throw error;
      }
    }
  );

  // Update user
  app.put(
    '/:id',
    { preHandler: [requireRole(Role.ADMIN)] },
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const { id } = request.params;
        const body = updateUserSchema.parse(request.body);

        const user = await prisma.user.update({
          where: { id: parseInt(id) },
          data: body,
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            isActive: true,
            createdAt: true,
          },
        });

        return reply.send({
          success: true,
          data: user,
        });
      } catch (error) {
        if (error instanceof z.ZodError) {
          return reply.status(400).send({
            success: false,
            error: error.errors[0].message,
          });
        }
        throw error;
      }
    }
  );

  // Delete user (soft delete)
  app.delete(
    '/:id',
    { preHandler: [requireRole(Role.ADMIN)] },
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const { id } = request.params;

      await prisma.user.update({
        where: { id: parseInt(id) },
        data: { isActive: false },
      });

      return reply.send({
        success: true,
        message: 'User deactivated successfully',
      });
    }
  );
}
