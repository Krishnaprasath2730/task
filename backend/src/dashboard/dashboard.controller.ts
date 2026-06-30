import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { DashboardService } from './dashboard.service';
import { Roles } from '../common/decorators';

@ApiTags('Dashboard')
@ApiBearerAuth('access-token')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Get dashboard statistics' })
  async getStats() {
    return this.dashboardService.getStats();
  }

  @Get('role-distribution')
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Get role distribution chart data' })
  async getRoleDistribution() {
    return this.dashboardService.getRoleDistribution();
  }

  @Get('user-growth')
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Get user growth chart data' })
  async getUserGrowth() {
    return this.dashboardService.getUserGrowth();
  }

  @Get('recent-activity')
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Get recent activity logs' })
  async getRecentActivity() {
    return this.dashboardService.getRecentActivity();
  }
}
