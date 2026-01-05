import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { prisma } from '../../config/database.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requirePermission } from '../../middleware/rbac.middleware.js';

const createSectorSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
});

const updateSectorSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
});

export async function sectorsRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('preHandler', authenticate);

  // Get all sectors
  app.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
    const sectors = await prisma.sector.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: { machines: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    return reply.send({
      success: true,
      data: sectors,
    });
  });

  // Get sector by ID
  app.get(
    '/:id',
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const { id } = request.params;

      const sector = await prisma.sector.findUnique({
        where: { id: parseInt(id) },
        include: {
          machines: {
            where: { isActive: true },
            include: {
              _count: {
                select: { sensors: true },
              },
            },
          },
        },
      });

      if (!sector) {
        return reply.status(404).send({
          success: false,
          error: 'Sector not found',
        });
      }

      return reply.send({
        success: true,
        data: sector,
      });
    }
  );

  // Create sector
  app.post(
    '/',
    { preHandler: [requirePermission('sectors:write')] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const body = createSectorSchema.parse(request.body);

        const sector = await prisma.sector.create({
          data: body,
        });

        return reply.status(201).send({
          success: true,
          data: sector,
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

  // Update sector
  app.put(
    '/:id',
    { preHandler: [requirePermission('sectors:write')] },
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const { id } = request.params;
        const body = updateSectorSchema.parse(request.body);

        const sector = await prisma.sector.update({
          where: { id: parseInt(id) },
          data: body,
        });

        return reply.send({
          success: true,
          data: sector,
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

  // Delete sector
  app.delete(
    '/:id',
    { preHandler: [requirePermission('sectors:delete')] },
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const { id } = request.params;

      await prisma.sector.update({
        where: { id: parseInt(id) },
        data: { isActive: false },
      });

      return reply.send({
        success: true,
        message: 'Sector deleted successfully',
      });
    }
  );

  // Get machines in sector
  app.get(
    '/:id/machines',
    async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      const { id } = request.params;

      const machines = await prisma.machine.findMany({
        where: {
          sectorId: parseInt(id),
          isActive: true,
        },
        include: {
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
    }
  );
}
