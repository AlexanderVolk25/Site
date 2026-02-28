import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // News categories
  const newsCat = await prisma.newsCategory.upsert({
    where: { slug: 'updates' },
    update: {},
    create: { name: 'Обновления', slug: 'updates' },
  });

  const eventsCat = await prisma.newsCategory.upsert({
    where: { slug: 'events' },
    update: {},
    create: { name: 'События', slug: 'events' },
  });

  // News
  await prisma.news.upsert({
    where: { slug: 'welcome-to-our-server' },
    update: {},
    create: {
      title: 'Добро пожаловать на наш сервер!',
      slug: 'welcome-to-our-server',
      excerpt: 'Мы рады приветствовать всех новых игроков на нашем сервере.',
      content: '# Добро пожаловать!\n\nМы рады приветствовать всех новых игроков на нашем Minecraft-сервере. Здесь вы найдёте дружное сообщество, интересный игровой процесс и много всего интересного.\n\n## Правила сервера\n\n1. Уважайте других игроков\n2. Не используйте читы\n3. Не гриферьте\n\nПриятной игры!',
      published: true,
      publishedAt: new Date(),
      categoryId: newsCat.id,
    },
  });

  await prisma.news.upsert({
    where: { slug: 'new-season-started' },
    update: {},
    create: {
      title: 'Новый сезон начался!',
      slug: 'new-season-started',
      excerpt: 'Стартовал новый сезон с новыми возможностями и улучшениями.',
      content: '# Новый сезон!\n\nМы запускаем новый сезон с обновлёнными механиками, новыми донат-привилегиями и улучшенной производительностью сервера.\n\n## Что нового\n\n- Новая карта мира\n- Новые привилегии в магазине\n- Улучшенная система экономики\n- Новые ивенты каждую неделю',
      published: true,
      publishedAt: new Date(Date.now() - 86400000),
      categoryId: eventsCat.id,
    },
  });

  // Shop categories
  const vipCat = await prisma.shopCategory.upsert({
    where: { slug: 'privileges' },
    update: {},
    create: {
      name: 'Привилегии',
      slug: 'privileges',
      description: 'Донат-привилегии для улучшения игрового опыта',
      sortOrder: 1,
    },
  });

  const itemsCat = await prisma.shopCategory.upsert({
    where: { slug: 'items' },
    update: {},
    create: {
      name: 'Предметы',
      slug: 'items',
      description: 'Игровые предметы и ресурсы',
      sortOrder: 2,
    },
  });

  // Shop products
  await prisma.shopProduct.upsert({
    where: { slug: 'vip' },
    update: {},
    create: {
      name: 'VIP',
      slug: 'vip',
      description: 'Базовая привилегия с дополнительными возможностями',
      price: 99,
      categoryId: vipCat.id,
      commands: ['lp user {player} parent set vip', 'give {player} diamond 5'],
      featured: true,
    },
  });

  await prisma.shopProduct.upsert({
    where: { slug: 'premium' },
    update: {},
    create: {
      name: 'Premium',
      slug: 'premium',
      description: 'Расширенная привилегия с максимальными возможностями',
      price: 249,
      oldPrice: 299,
      categoryId: vipCat.id,
      commands: ['lp user {player} parent set premium', 'give {player} diamond 20', 'eco give {player} 5000'],
      featured: true,
    },
  });

  await prisma.shopProduct.upsert({
    where: { slug: 'starter-kit' },
    update: {},
    create: {
      name: 'Стартовый набор',
      slug: 'starter-kit',
      description: '64 алмаза, полный комплект железной брони и инструментов',
      price: 59,
      categoryId: itemsCat.id,
      commands: [
        'give {player} diamond 64',
        'give {player} iron_chestplate 1',
        'give {player} iron_leggings 1',
        'give {player} iron_helmet 1',
        'give {player} iron_boots 1',
        'give {player} iron_sword 1',
        'give {player} iron_pickaxe 1',
      ],
    },
  });

  // Promo code
  await prisma.promoCode.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: {
      code: 'WELCOME10',
      type: 'PERCENT',
      value: 10,
      maxUses: 100,
      active: true,
    },
  });

  // Site settings
  const settings = [
    { key: 'server_ip', value: 'play.example.com' },
    { key: 'server_port', value: '25565' },
    { key: 'site_name', value: 'MyCraft Server' },
    { key: 'site_description', value: 'Лучший Minecraft сервер' },
    { key: 'discord_url', value: 'https://discord.gg/example' },
    { key: 'vk_url', value: 'https://vk.com/example' },
    { key: 'telegram_url', value: 'https://t.me/example' },
  ];

  for (const setting of settings) {
    await prisma.siteSettings.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
