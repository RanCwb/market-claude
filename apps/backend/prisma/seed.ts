import { PrismaClient, UserRole, StoreStatus, ProductStatus, PostStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // ============================================================
  // CATEGORIES
  // ============================================================
  console.log('📦 Creating categories...');

  const categories = [
    { name: 'Electronics', slug: 'electronics', icon: '💻', order: 1 },
    { name: 'Fashion', slug: 'fashion', icon: '👗', order: 2 },
    { name: 'Home Appliances', slug: 'home-appliances', icon: '🏠', order: 3 },
    { name: 'Sports', slug: 'sports', icon: '⚽', order: 4 },
    { name: 'Beauty', slug: 'beauty', icon: '💄', order: 5 },
    { name: 'Pets', slug: 'pets', icon: '🐾', order: 6 },
    { name: 'Toys', slug: 'toys', icon: '🧸', order: 7 },
    { name: 'Books', slug: 'books', icon: '📚', order: 8 },
    { name: 'Gaming', slug: 'gaming', icon: '🎮', order: 9 },
    { name: 'Technology', slug: 'technology', icon: '🔧', order: 10 },
    { name: 'Garden', slug: 'garden', icon: '🌱', order: 11 },
    { name: 'Tools', slug: 'tools', icon: '🔨', order: 12 },
    { name: 'Furniture', slug: 'furniture', icon: '🛋️', order: 13 },
    { name: 'Automotive', slug: 'automotive', icon: '🚗', order: 14 },
    { name: 'Mobile Phones', slug: 'mobile-phones', icon: '📱', order: 15 },
    { name: 'Computers', slug: 'computers', icon: '🖥️', order: 16 },
    { name: 'Kitchen', slug: 'kitchen', icon: '🍳', order: 17 },
    { name: 'Baby Products', slug: 'baby-products', icon: '👶', order: 18 },
  ];

  const createdCategories: Record<string, { id: string }> = {};

  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    createdCategories[cat.slug] = created;
  }

  // Sub-categories for Electronics
  const electronicsSubcats = [
    { name: 'Smartphones', slug: 'smartphones', icon: '📱', parentId: createdCategories['electronics'].id, order: 1 },
    { name: 'Laptops', slug: 'laptops', icon: '💻', parentId: createdCategories['electronics'].id, order: 2 },
    { name: 'Tablets', slug: 'tablets', icon: '📟', parentId: createdCategories['electronics'].id, order: 3 },
    { name: 'Headphones', slug: 'headphones', icon: '🎧', parentId: createdCategories['electronics'].id, order: 4 },
  ];

  for (const cat of electronicsSubcats) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  // ============================================================
  // USERS
  // ============================================================
  console.log('👤 Creating users...');

  const hashedPassword = await bcrypt.hash('password123', 10);

  // Super Admin
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@achouaqui.com' },
    update: {},
    create: {
      name: 'Platform Admin',
      email: 'admin@achouaqui.com',
      password: hashedPassword,
      role: UserRole.SUPER_ADMIN,
      isVerified: true,
    },
  });

  // Store Owner 1
  const storeOwner1 = await prisma.user.upsert({
    where: { email: 'techstore@achouaqui.com' },
    update: {},
    create: {
      name: 'Tech Store Owner',
      email: 'techstore@achouaqui.com',
      password: hashedPassword,
      role: UserRole.STORE_OWNER,
      isVerified: true,
    },
  });

  // Store Owner 2
  const storeOwner2 = await prisma.user.upsert({
    where: { email: 'fashionstore@achouaqui.com' },
    update: {},
    create: {
      name: 'Fashion Store Owner',
      email: 'fashionstore@achouaqui.com',
      password: hashedPassword,
      role: UserRole.STORE_OWNER,
      isVerified: true,
    },
  });

  // Customer 1
  const customer1 = await prisma.user.upsert({
    where: { email: 'customer@achouaqui.com' },
    update: {},
    create: {
      name: 'João Silva',
      email: 'customer@achouaqui.com',
      password: hashedPassword,
      role: UserRole.CUSTOMER,
      isVerified: true,
      street: 'Rua das Flores',
      number: '123',
      neighborhood: 'Centro',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01310-100',
    },
  });

  // ============================================================
  // STORES
  // ============================================================
  console.log('🏪 Creating stores...');

  const techStore = await prisma.store.upsert({
    where: { slug: 'tech-world' },
    update: {},
    create: {
      name: 'Tech World',
      slug: 'tech-world',
      description: 'The best electronics and technology products. We offer the latest gadgets and devices.',
      status: StoreStatus.ACTIVE,
      ownerId: storeOwner1.id,
      email: 'contact@techworld.com',
      phone: '+55 11 99999-0001',
      city: 'São Paulo',
      state: 'SP',
      rating: 4.8,
      totalReviews: 142,
    },
  });

  const fashionStore = await prisma.store.upsert({
    where: { slug: 'moda-brasil' },
    update: {},
    create: {
      name: 'Moda Brasil',
      slug: 'moda-brasil',
      description: 'Fashion clothing and accessories for all styles. Brazilian fashion at its best.',
      status: StoreStatus.ACTIVE,
      ownerId: storeOwner2.id,
      email: 'contact@modabrasil.com',
      phone: '+55 11 99999-0002',
      city: 'Rio de Janeiro',
      state: 'RJ',
      rating: 4.6,
      totalReviews: 98,
    },
  });

  // Add store users
  await prisma.storeUser.upsert({
    where: { storeId_userId: { storeId: techStore.id, userId: storeOwner1.id } },
    update: {},
    create: {
      storeId: techStore.id,
      userId: storeOwner1.id,
      role: UserRole.STORE_OWNER,
    },
  });

  await prisma.storeUser.upsert({
    where: { storeId_userId: { storeId: fashionStore.id, userId: storeOwner2.id } },
    update: {},
    create: {
      storeId: fashionStore.id,
      userId: storeOwner2.id,
      role: UserRole.STORE_OWNER,
    },
  });

  // ============================================================
  // PRODUCTS
  // ============================================================
  console.log('🛍️ Creating products...');

  const electronicsId = createdCategories['electronics'].id;
  const fashionId = createdCategories['fashion'].id;

  // Tech Store Products
  const products = [
    {
      name: 'iPhone 15 Pro 256GB',
      slug: 'iphone-15-pro-256gb',
      description: 'Apple iPhone 15 Pro with titanium design, A17 Pro chip, and amazing camera system.',
      price: 7499.99,
      comparePrice: 8299.99,
      stock: 15,
      status: ProductStatus.ACTIVE,
      featured: true,
      storeId: techStore.id,
      categoryId: electronicsId,
      rating: 4.9,
      totalReviews: 47,
    },
    {
      name: 'Samsung Galaxy S24 Ultra',
      slug: 'samsung-galaxy-s24-ultra',
      description: 'Samsung flagship with 200MP camera, S Pen, and powerful Snapdragon 8 Gen 3.',
      price: 6799.99,
      comparePrice: 7499.99,
      stock: 22,
      status: ProductStatus.ACTIVE,
      featured: true,
      storeId: techStore.id,
      categoryId: electronicsId,
      rating: 4.7,
      totalReviews: 35,
    },
    {
      name: 'MacBook Pro 14" M3',
      slug: 'macbook-pro-14-m3',
      description: 'Apple MacBook Pro with M3 chip, 16GB RAM, 512GB SSD. Perfect for professionals.',
      price: 13999.99,
      comparePrice: null,
      stock: 8,
      status: ProductStatus.ACTIVE,
      featured: false,
      storeId: techStore.id,
      categoryId: electronicsId,
      rating: 4.8,
      totalReviews: 23,
    },
    {
      name: 'Sony WH-1000XM5 Headphones',
      slug: 'sony-wh-1000xm5',
      description: 'Industry-leading noise canceling headphones with 30-hour battery life.',
      price: 1899.99,
      comparePrice: 2299.99,
      stock: 30,
      status: ProductStatus.ACTIVE,
      featured: false,
      storeId: techStore.id,
      categoryId: electronicsId,
      rating: 4.6,
      totalReviews: 89,
    },
  ];

  for (const product of products) {
    const existing = await prisma.product.findFirst({
      where: { storeId: product.storeId, slug: product.slug },
    });

    if (!existing) {
      const created = await prisma.product.create({ data: product });

      // Add placeholder image
      await prisma.productImage.create({
        data: {
          url: `https://placehold.co/600x600/2563EB/white?text=${encodeURIComponent(product.name.split(' ')[0])}`,
          alt: product.name,
          isPrimary: true,
          order: 0,
          productId: created.id,
        },
      });
    }
  }

  // Fashion Store Products
  const fashionProducts = [
    {
      name: 'Classic White Sneaker',
      slug: 'classic-white-sneaker',
      description: 'Timeless white sneakers perfect for any casual outfit. Comfortable and stylish.',
      price: 299.99,
      comparePrice: 399.99,
      stock: 50,
      status: ProductStatus.ACTIVE,
      featured: true,
      storeId: fashionStore.id,
      categoryId: fashionId,
      rating: 4.5,
      totalReviews: 62,
    },
    {
      name: 'Summer Dress Collection',
      slug: 'summer-dress-collection',
      description: 'Beautiful summer dresses in vibrant colors. Light fabric, perfect for hot days.',
      price: 189.99,
      comparePrice: 249.99,
      stock: 35,
      status: ProductStatus.ACTIVE,
      featured: true,
      storeId: fashionStore.id,
      categoryId: fashionId,
      rating: 4.7,
      totalReviews: 41,
    },
  ];

  for (const product of fashionProducts) {
    const existing = await prisma.product.findFirst({
      where: { storeId: product.storeId, slug: product.slug },
    });

    if (!existing) {
      const created = await prisma.product.create({ data: product });

      await prisma.productImage.create({
        data: {
          url: `https://placehold.co/600x600/7C3AED/white?text=${encodeURIComponent(product.name.split(' ')[0])}`,
          alt: product.name,
          isPrimary: true,
          order: 0,
          productId: created.id,
        },
      });
    }
  }

  // ============================================================
  // POSTS
  // ============================================================
  console.log('📝 Creating posts...');

  await prisma.post.upsert({
    where: { storeId_slug: { storeId: techStore.id, slug: 'black-friday-deals' } },
    update: {},
    create: {
      title: 'Black Friday Deals - Up to 50% Off!',
      slug: 'black-friday-deals',
      content: 'Get amazing deals on all our electronics! We have the biggest Black Friday sale ever with up to 50% off on smartphones, laptops, and accessories.',
      status: PostStatus.PUBLISHED,
      storeId: techStore.id,
      publishedAt: new Date(),
    },
  });

  await prisma.post.upsert({
    where: { storeId_slug: { storeId: fashionStore.id, slug: 'summer-collection-2024' } },
    update: {},
    create: {
      title: 'New Summer Collection 2024 Has Arrived!',
      slug: 'summer-collection-2024',
      content: 'Our new summer collection is here! Discover beautiful dresses, casual shirts, and accessories perfect for the beach and hot summer days.',
      status: PostStatus.PUBLISHED,
      storeId: fashionStore.id,
      publishedAt: new Date(),
    },
  });

  // ============================================================
  // CARTS
  // ============================================================
  await prisma.cart.upsert({
    where: { customerId: customer1.id },
    update: {},
    create: { customerId: customer1.id },
  });

  console.log('✅ Database seeded successfully!');
  console.log('');
  console.log('📋 Test Accounts:');
  console.log('  Super Admin: admin@achouaqui.com / password123');
  console.log('  Store Owner: techstore@achouaqui.com / password123');
  console.log('  Store Owner: fashionstore@achouaqui.com / password123');
  console.log('  Customer:    customer@achouaqui.com / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
