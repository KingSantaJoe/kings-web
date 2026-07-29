const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const result = await prisma.tenant.updateMany({
    data: {
      plan: 'premium'
    }
  });
  console.log(`Updated ${result.count} tenants to premium.`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
