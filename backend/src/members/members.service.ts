import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Role } from '../common/enums/role.enum';
import { Status } from '../common/enums/status.enum';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateMemberDto, UpdateMemberDto } from './dto';
import { PaginationDto } from '../common/dto';

@Injectable()
export class MembersService {
  private readonly logger = new Logger(MembersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async findAll(query: PaginationDto, userRole: Role) {
    const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc' } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const allowedSortFields = ['name', 'email', 'role', 'status', 'createdAt'];
    const orderField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';

    const [members, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [orderField]: sortOrder },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: members,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  async findOne(id: string) {
    const member = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!member) {
      throw new NotFoundException(`Member with ID ${id} not found`);
    }

    return member;
  }

  async create(dto: CreateMemberDto, currentUserId: string) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    const member = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email.toLowerCase(),
        password: hashedPassword,
        role: dto.role,
        status: dto.status || Status.ACTIVE,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await this.auditService.log(
      currentUserId,
      'CREATE_MEMBER',
      'members',
      `Created member: ${member.email} with role ${member.role}`,
    );

    this.logger.log(`Member created: ${member.email} by ${currentUserId}`);

    return member;
  }

  async update(id: string, dto: UpdateMemberDto, currentUserId: string) {
    const existingMember = await this.prisma.user.findUnique({ where: { id } });

    if (!existingMember) {
      throw new NotFoundException(`Member with ID ${id} not found`);
    }

    if (dto.email && dto.email.toLowerCase() !== existingMember.email) {
      const emailTaken = await this.prisma.user.findUnique({
        where: { email: dto.email.toLowerCase() },
      });
      if (emailTaken) {
        throw new ConflictException('Email is already in use');
      }
    }

    const updateData: Prisma.UserUpdateInput = {};

    if (dto.name) updateData.name = dto.name;
    if (dto.email) updateData.email = dto.email.toLowerCase();
    if (dto.role) updateData.role = dto.role;
    if (dto.status !== undefined) updateData.status = dto.status;
    if (dto.password) {
      updateData.password = await bcrypt.hash(dto.password, 12);
    }

    const member = await this.prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await this.auditService.log(
      currentUserId,
      'UPDATE_MEMBER',
      'members',
      `Updated member: ${member.email}`,
    );

    this.logger.log(`Member updated: ${member.email} by ${currentUserId}`);

    return member;
  }

  async remove(id: string, currentUserId: string, currentUserRole: Role) {
    if (currentUserRole !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can delete members');
    }

    const member = await this.prisma.user.findUnique({ where: { id } });

    if (!member) {
      throw new NotFoundException(`Member with ID ${id} not found`);
    }

    if (member.id === currentUserId) {
      throw new ForbiddenException('You cannot delete your own account');
    }

    await this.prisma.user.delete({ where: { id } });

    await this.auditService.log(
      currentUserId,
      'DELETE_MEMBER',
      'members',
      `Deleted member: ${member.email}`,
    );

    this.logger.log(`Member deleted: ${member.email} by ${currentUserId}`);

    return { message: 'Member deleted successfully' };
  }
}
