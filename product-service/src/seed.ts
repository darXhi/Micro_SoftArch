import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();

  const categoriesData = [
    { id: 1, name: 'Espresso Series' },
    { id: 2, name: 'Latte Blends' },
    { id: 3, name: 'Non-Coffee' },
    { id: 4, name: 'Pastries' },
  ];

  for (const cat of categoriesData) {
    await prisma.categories.upsert({
      where: { id: cat.id },
      update: { name: cat.name },
      create: cat,
    });
  }

  const productsData = [
    {
      id: 1,
      name: 'Espresso Shot Classic',
      description: 'A strong and bold espresso shot made from premium arabica beans',
      price: 25000,
      stock: 100,
      image_url: null,
      category_id: 1,
    },
    {
      id: 2,
      name: 'Double Espresso Ristretto',
      description: 'Double shot ristretto with intense concentrated flavor profile',
      price: 30000,
      stock: 80,
      image_url: null,
      category_id: 1,
    },
    {
      id: 3,
      name: 'Caffe Latte Grande',
      description: 'Smooth espresso blended with steamed milk and light foam topping',
      price: 35000,
      stock: 150,
      image_url: null,
      category_id: 2,
    },
    {
      id: 4,
      name: 'Vanilla Latte Sweet',
      description: 'Creamy latte with house made vanilla syrup and steamed milk',
      price: 38000,
      stock: 120,
      image_url: null,
      category_id: 2,
    },
    {
      id: 5,
      name: 'Matcha Latte Premium',
      description: 'Japanese grade matcha powder blended with oat milk and honey',
      price: 40000,
      stock: 90,
      image_url: null,
      category_id: 3,
    },
    {
      id: 6,
      name: 'Chocolate Frappe Cool',
      description: 'Rich blended chocolate drink with whipped cream and cocoa drizzle',
      price: 42000,
      stock: 75,
      image_url: null,
      category_id: 3,
    },
    {
      id: 7,
      name: 'Butter Croissant Fresh',
      description: 'Flaky buttery croissant baked fresh every morning in store',
      price: 22000,
      stock: 50,
      image_url: null,
      category_id: 4,
    },
    {
      id: 8,
      name: 'Blueberry Muffin Soft',
      description: 'Soft and moist muffin loaded with fresh blueberry chunks inside',
      price: 25000,
      stock: 40,
      image_url: null,
      category_id: 4,
    },
  ];

  for (const prod of productsData) {
    await prisma.products.upsert({
      where: { id: prod.id },
      update: {
        name: prod.name,
        description: prod.description,
        price: prod.price,
        stock: prod.stock,
        image_url: prod.image_url,
        category_id: prod.category_id,
      },
      create: prod,
    });
  }

  console.log('Product seed completed.');
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
