import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.auditLog.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('Admin@123', 12);

  // Create Admin
  const admin = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@rbac.com',
      password: hashedPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });
  console.log(`✅ Admin created: ${admin.email}`);

  // Create Manager
  const manager = await prisma.user.create({
    data: {
      name: 'John Manager',
      email: 'manager@rbac.com',
      password: await bcrypt.hash('Manager@123', 12),
      role: 'MANAGER',
      status: 'ACTIVE',
    },
  });
  console.log(`✅ Manager created: ${manager.email}`);

  // Create Members
  const memberNames = [
    { name: 'Alice Johnson', email: 'alice@rbac.com' },
    { name: 'Bob Smith', email: 'bob@rbac.com' },
    { name: 'Carol Williams', email: 'carol@rbac.com' },
    { name: 'David Brown', email: 'david@rbac.com' },
    { name: 'Eva Martinez', email: 'eva@rbac.com' },
    { name: 'Frank Wilson', email: 'frank@rbac.com' },
    { name: 'Grace Lee', email: 'grace@rbac.com' },
    { name: 'Henry Taylor', email: 'henry@rbac.com' },
    { name: 'Ivy Anderson', email: 'ivy@rbac.com' },
    { name: 'Jack Thomas', email: 'jack@rbac.com' },
  ];

  const memberPassword = await bcrypt.hash('Member@123', 12);

  for (const member of memberNames) {
    await prisma.user.create({
      data: {
        name: member.name,
        email: member.email,
        password: memberPassword,
        role: 'MEMBER',
        status: Math.random() > 0.3 ? 'ACTIVE' : 'INACTIVE',
      },
    });
  }
  console.log(`✅ ${memberNames.length} members created`);

  // Create some audit logs
  await prisma.auditLog.createMany({
    data: [
      { userId: admin.id, action: 'LOGIN', resource: 'auth' },
      { userId: admin.id, action: 'CREATE_MEMBER', resource: 'members' },
      { userId: manager.id, action: 'LOGIN', resource: 'auth' },
      { userId: manager.id, action: 'UPDATE_MEMBER', resource: 'members' },
    ],
  });
  console.log('✅ Audit logs created');

  console.log('🎉 Seeding complete!');
  console.log('\n📋 Login credentials:');
  console.log('  Admin:   admin@rbac.com   / Admin@123');
  console.log('  Manager: manager@rbac.com / Manager@123');
  console.log('  Member:  alice@rbac.com   / Member@123');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
