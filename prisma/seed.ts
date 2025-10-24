// prisma/seed.ts

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  const category = await prisma.category.create({
    data: { name: 'Tech' },
  });

  const product1 = await prisma.product.create({
    data: {
      name: 'Teclado Mecânico',
      description: 'Teclado mecânico com switches azul e iluminação RGB.',
      price: 129.9,
      categoryId: category.id,
    },
  });

  const product2 = await prisma.product.create({
    data: {
      name: 'Mouse Gamer',
      description: 'Mouse gamer ótico com 16000 DPI e botões programáveis.',
      price: 89.5,
      categoryId: category.id,
    },
  });

  console.log({ category, product1, product2 });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

