import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { FastifyInstance } from 'fastify';
import { prisma } from '../../config/database.js';
import { AuthResponse, TokenPayload, Role } from '@maintenance/shared';

export class AuthService {
  constructor(private app: FastifyInstance) {}

  async login(email: string, password: string): Promise<AuthResponse> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.isActive) {
      throw new Error('Invalid credentials');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    // Generate tokens
    const accessToken = this.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role as Role,
    });

    const refreshToken = this.generateRefreshToken(user.id);

    // Store refresh token hash
    const hashedToken = await bcrypt.hash(refreshToken, 10);
    await prisma.refreshToken.create({
      data: {
        token: hashedToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role as Role,
        isActive: user.isActive,
        lastLoginAt: user.lastLoginAt,
      },
    };
  }

  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    // Verify refresh token format
    let decoded: { userId: number; tokenId: string };
    try {
      decoded = this.app.jwt.verify(refreshToken);
    } catch {
      throw new Error('Invalid refresh token');
    }

    // Find stored tokens for user
    const storedTokens = await prisma.refreshToken.findMany({
      where: {
        userId: decoded.userId,
        isRevoked: false,
        expiresAt: { gt: new Date() },
      },
    });

    // Verify against stored hash
    let validToken: typeof storedTokens[0] | null = null;
    for (const token of storedTokens) {
      if (await bcrypt.compare(refreshToken, token.token)) {
        validToken = token;
        break;
      }
    }

    if (!validToken) {
      throw new Error('Invalid refresh token');
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user || !user.isActive) {
      throw new Error('User not found or inactive');
    }

    // Revoke old token
    await prisma.refreshToken.update({
      where: { id: validToken.id },
      data: { isRevoked: true },
    });

    // Generate new tokens
    const newAccessToken = this.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role as Role,
    });

    const newRefreshToken = this.generateRefreshToken(user.id);

    // Store new refresh token
    const hashedToken = await bcrypt.hash(newRefreshToken, 10);
    await prisma.refreshToken.create({
      data: {
        token: hashedToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(refreshToken: string): Promise<void> {
    try {
      const decoded: { userId: number } = this.app.jwt.verify(refreshToken);

      // Revoke all refresh tokens for user
      await prisma.refreshToken.updateMany({
        where: { userId: decoded.userId },
        data: { isRevoked: true },
      });
    } catch {
      // Token might be invalid, but logout should still succeed
    }
  }

  async getMe(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  async changePassword(userId: number, currentPassword: string, newPassword: string): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      throw new Error('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    // Revoke all refresh tokens to force re-login
    await prisma.refreshToken.updateMany({
      where: { userId },
      data: { isRevoked: true },
    });
  }

  private generateAccessToken(payload: TokenPayload): string {
    return this.app.jwt.sign(payload, { expiresIn: '15m' });
  }

  private generateRefreshToken(userId: number): string {
    return this.app.jwt.sign({ userId, tokenId: uuidv4() }, { expiresIn: '7d' });
  }
}
