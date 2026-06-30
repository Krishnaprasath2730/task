import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  async log(userId: string, action: string, resource: string, details?: string) {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId,
          action,
          resource,
          details,
        },
      });
      this.logger.debug(`Audit: ${action} on ${resource} by ${userId}`);
    } catch (error) {
      this.logger.error(`Failed to create audit log: ${error}`);
    }
  }

  async findAll(page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      }),
      this.prisma.auditLog.count(),
    ]);

    return {
      data: logs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
