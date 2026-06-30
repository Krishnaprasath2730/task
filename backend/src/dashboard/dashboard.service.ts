import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [total, admins, managers, members, activeUsers, inactiveUsers] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.user.count({ where: { role: Role.ADMIN } }),
        this.prisma.user.count({ where: { role: Role.MANAGER } }),
        this.prisma.user.count({ where: { role: Role.MEMBER } }),
        this.prisma.user.count({ where: { status: 'ACTIVE' } }),
        this.prisma.user.count({ where: { status: 'INACTIVE' } }),
      ]);

    return {
      totalUsers: total,
      totalAdmins: admins,
      totalManagers: managers,
      totalMembers: members,
      activeUsers,
      inactiveUsers,
    };
  }

  async getRoleDistribution() {
    const [admins, managers, members] = await Promise.all([
      this.prisma.user.count({ where: { role: Role.ADMIN } }),
      this.prisma.user.count({ where: { role: Role.MANAGER } }),
      this.prisma.user.count({ where: { role: Role.MEMBER } }),
    ]);

    return [
      { name: 'Admins', value: admins, color: '#6366f1' },
      { name: 'Managers', value: managers, color: '#8b5cf6' },
      { name: 'Members', value: members, color: '#a78bfa' },
    ];
  }

  async getUserGrowth() {
    // Get user creation data grouped by month for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const users = await this.prisma.user.findMany({
      where: {
        createdAt: { gte: sixMonthsAgo },
      },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const monthlyData: Record<string, number> = {};
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];

    // Initialize last 6 months
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const key = `${months[date.getMonth()]} ${date.getFullYear()}`;
      monthlyData[key] = 0;
    }

    // Count users per month
    users.forEach((user) => {
      const date = new Date(user.createdAt);
      const key = `${months[date.getMonth()]} ${date.getFullYear()}`;
      if (monthlyData[key] !== undefined) {
        monthlyData[key]++;
      }
    });

    return Object.entries(monthlyData).map(([month, count]) => ({
      month,
      users: count,
    }));
  }

  async getRecentActivity() {
    const logs = await this.prisma.auditLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { name: true, email: true, role: true },
        },
      },
    });

    return logs;
  }
}
