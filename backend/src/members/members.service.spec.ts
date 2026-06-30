import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { MembersService } from './members.service';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { Role } from '../common/enums/role.enum';
import { Status } from '../common/enums/status.enum';

describe('MembersService', () => {
  let service: MembersService;

  const mockPrismaService = {
    user: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
  };

  const mockAuditService = {
    log: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MembersService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: AuditService, useValue: mockAuditService },
      ],
    }).compile();

    service = module.get<MembersService>(MembersService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return paginated members', async () => {
      const mockMembers = [
        { id: '1', name: 'User 1', email: 'u1@test.com', role: 'MEMBER', status: 'ACTIVE' },
        { id: '2', name: 'User 2', email: 'u2@test.com', role: 'MEMBER', status: 'ACTIVE' },
      ];

      mockPrismaService.user.findMany.mockResolvedValue(mockMembers);
      mockPrismaService.user.count.mockResolvedValue(2);

      const result = await service.findAll(
        { page: 1, limit: 10 },
        Role.ADMIN,
      );

      expect(result.data).toHaveLength(2);
      expect(result.meta.total).toBe(2);
      expect(result.meta.page).toBe(1);
    });

    it('should handle search query', async () => {
      mockPrismaService.user.findMany.mockResolvedValue([]);
      mockPrismaService.user.count.mockResolvedValue(0);

      const result = await service.findAll(
        { page: 1, limit: 10, search: 'test' },
        Role.ADMIN,
      );

      expect(result.data).toHaveLength(0);
      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            OR: [
              { name: { contains: 'test', mode: 'insensitive' } },
              { email: { contains: 'test', mode: 'insensitive' } },
            ],
          },
        }),
      );
    });
  });

  describe('findOne', () => {
    it('should return a member by ID', async () => {
      const mockMember = {
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
        role: 'MEMBER',
        status: 'ACTIVE',
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockMember);

      const result = await service.findOne('1');
      expect(result.email).toBe('test@example.com');
    });

    it('should throw NotFoundException if member not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(service.findOne('invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    const createDto = {
      name: 'New Member',
      email: 'new@example.com',
      password: 'StrongP@ss1',
      role: Role.MEMBER,
      status: Status.ACTIVE,
    };

    it('should create a member successfully', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.user.create.mockResolvedValue({
        id: 'new-uuid',
        ...createDto,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.create(createDto, 'admin-id');
      expect(result.email).toBe(createDto.email);
    });

    it('should throw ConflictException if email exists', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({ id: 'existing' });

      await expect(service.create(createDto, 'admin-id')).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('update', () => {
    it('should update a member successfully', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: '1',
        email: 'old@example.com',
      });

      mockPrismaService.user.update.mockResolvedValue({
        id: '1',
        name: 'Updated Name',
        email: 'old@example.com',
        role: 'MEMBER',
        status: 'ACTIVE',
      });

      const result = await service.update(
        '1',
        { name: 'Updated Name' },
        'admin-id',
      );

      expect(result.name).toBe('Updated Name');
    });

    it('should throw NotFoundException if member not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(
        service.update('invalid', { name: 'Test' }, 'admin-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete a member as admin', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'member-id',
        email: 'member@test.com',
      });
      mockPrismaService.user.delete.mockResolvedValue({});

      const result = await service.remove('member-id', 'admin-id', Role.ADMIN);
      expect(result.message).toBe('Member deleted successfully');
    });

    it('should throw ForbiddenException for non-admin', async () => {
      await expect(
        service.remove('member-id', 'manager-id', Role.MANAGER),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should prevent self-deletion', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'admin-id',
        email: 'admin@test.com',
      });

      await expect(
        service.remove('admin-id', 'admin-id', Role.ADMIN),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
