import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { prisma } from '../../config/database.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';

const createMachineSchema = z.object({
  sectorId: z.number().int().positive(),
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  location: z.string().optional(),
  serialNumber: z.string().optional(),
});

const updateMachineSchema = z.object({
  sectorId: z.number().int().positive().optional(),
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  location: z.string().optional(),
  serialNumber: z.string().optional(),
  isActive: z.boolean().optional(),
});

export async function machinesRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);

  // Get all machines
  app.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
    const machines = await prisma.machine.findMany({
      where: { isActive: true },
      include: {
        sector: {
          select: { id: true, name: true },
        },
        _count: {
          select: { sensors: true, tasks: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    return reply.send({
      success: true,
      data: machines,
    });
  });

  // Get machine by ID
  app.get(
    '/:id',
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const { id } = request.params;

      const machine = await prisma.machine.findUnique({
        where: { id: parseInt(id) },
        include: {
          sector: true,
          sensors: {
            where: { isActive: true },
          },
        },
      });

      if (!machine) {
        return reply.status(404).send({
          success: false,
          error: 'Machine not found',
        });
      }

      return reply.send({
        success: true,
        data: machine,
      });
    }
  );

  // Create machine
  app.post(
    '/',
    { preHandler: [requirePermission('machines:write')] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const body = createMachineSchema.parse(request.body);

        const machine = await prisma.machine.create({
          data: body,
          include: {
            sector: {
              select: { id: true, name: true },
            },
          },
        });

        return reply.status(201).send({
          success: true,
          data: machine,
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

  // Update machine
  app.put(
    '/:id',
    { preHandler: [requirePermission('machines:write')] },
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const { id } = request.params;
        const body = updateMachineSchema.parse(request.body);

        const machine = await prisma.machine.update({
          where: { id: parseInt(id) },
          data: body,
          include: {
            sector: {
              select: { id: true, name: true },
            },
          },
        });

        return reply.send({
          success: true,
          data: machine,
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

  // Delete machine
  app.delete(
    '/:id',
    { preHandler: [requirePermission('machines:delete')] },
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const { id } = request.params;

      await prisma.machine.update({
        where: { id: parseInt(id) },
        data: { isActive: false },
      });

      return reply.send({
        success: true,
        message: 'Machine deleted successfully',
      });
    }
  );

  // Get sensors for machine
  app.get(
    '/:id/sensors',
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const { id } = request.params;

      const sensors = await prisma.sensor.findMany({
        where: {
          machineId: parseInt(id),
          isActive: true,
        },
        orderBy: { name: 'asc' },
      });

      return reply.send({
        success: true,
        data: sensors,
      });
    }
  );

  // Get tasks for machine
  app.get(
    '/:id/tasks',
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const { id } = request.params;

      const tasks = await prisma.task.findMany({
        where: {
          machineId: parseInt(id),
        },
        include: {
          assignedTo: {
            select: { id: true, firstName: true, lastName: true },
          },
          createdBy: {
            select: { id: true, firstName: true, lastName: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return reply.send({
        success: true,
        data: tasks,
      });
    }
  );
}
