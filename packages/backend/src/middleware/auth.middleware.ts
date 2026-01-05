import { FastifyRequest, FastifyReply } from 'fastify';
import { TokenPayload } from '@maintenance/shared';

declare module 'fastify' {
  interface FastifyRequest {
    user: TokenPayload | null;
  }
}

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    const token = request.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return reply.status(401).send({
        success: false,
        error: 'Authentication required',
      });
    }

    const decoded = request.server.jwt.verify<TokenPayload>(token);
    request.user = decoded;
  } catch (error) {
    return reply.status(401).send({
      success: false,
      error: 'Invalid or expired token',
    });
  }
}
