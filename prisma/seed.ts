// import { Condition, ItemStatus, PrismaClient, Role, Unit, UserStatus } from '@prisma/client';
// import bcrypt from 'bcryptjs';

// const prisma = new PrismaClient();

// // Get default admin credentials from environment variables
// const DEFAULT_ADMIN_EMAIL = process.env.DEFAULT_ADMIN_EMAIL;
// const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD;
// const DEFAULT_ADMIN_FULLNAME = process.env.DEFAULT_ADMIN_FULLNAME;

// async function seedAdmin() {
//   console.log('Seeding default admin...');

//   // Check if there are any admin users
//   const existingAdmin = await prisma.user.findFirst({
//     where: {
//       role: Role.ADMIN,
//       isDeleted: false,
//     },
//   });

//   if (existingAdmin) {
//     console.log('Admin user already exists. Skipping admin seed.');
//     console.log(`Email: ${existingAdmin.email}`);
//     return;
//   }

//   // Create default admin user
//   const hashedPassword = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD!, 12);

//   const adminUser = await prisma.user.create({
//     data: {
//       fullName: DEFAULT_ADMIN_FULLNAME!,
//       email: DEFAULT_ADMIN_EMAIL!,
//       password: hashedPassword,
//       role: Role.ADMIN,
//       status: UserStatus.ACTIVE,
//       phoneNumber: null,
//       address: null,
//     },
//   });

//   console.log('✅ Default Admin user created successfully!');
//   console.log(`Email: ${adminUser.email}`);
//   console.log(`Password: ${DEFAULT_ADMIN_PASSWORD}`);
// }

// async function seedBookItems() {
//   console.log('Seeding book items...');

//   const count = await prisma.bookItem.count();
//   if (count > 0) {
//     console.log(`Book items already seeded (${count} records). Skipping book item seed.`);
//     return;
//   }

//   // Check how many books exist
//   const bookCount = await prisma.book.count();
//   console.log(`Found ${bookCount} books in database`);

//   const bookItems = [];

//   // Generate 5 book items for each book (bookId 1 to actual book count)
//   for (let bookId = 1; bookId <= bookCount; bookId++) {
//     for (let itemNumber = 1; itemNumber <= 5; itemNumber++) {
//       const code = `BK${bookId.toString().padStart(3, '0')}-${itemNumber.toString().padStart(2, '0')}`;

//       // Random condition and status
//       const conditions = [Condition.NEW, Condition.GOOD, Condition.WORN, Condition.DAMAGED];
//       const statuses = [
//         ItemStatus.AVAILABLE,
//         ItemStatus.ON_BORROW,
//         ItemStatus.RESERVED,
//         ItemStatus.MAINTENANCE,
//       ];

//       const condition = conditions[Math.floor(Math.random() * conditions.length)];
//       const status = statuses[Math.floor(Math.random() * statuses.length)];

//       // Random acquisition date within the last 2 years
//       const acquisitionDate = new Date();
//       acquisitionDate.setDate(acquisitionDate.getDate() - Math.floor(Math.random() * 730));

//       bookItems.push({
//         bookId,
//         code,
//         condition,
//         status,
//         acquisitionDate,
//       });
//     }
//   }

//   await prisma.bookItem.createMany({
//     data: bookItems,
//   });

//   console.log('✅ Book items seeded successfully!');
// }

// async function seedPolicies() {
//   console.log('Seeding policies...');

//   const policies = [
//     {
//       id: 'LOST_BOOK',
//       name: 'Lost Book',
//       amount: 100,
//       unit: Unit.FIXED,
//     },
//     {
//       id: 'DAMAGED_BOOK',
//       name: 'Severely Damaged Book',
//       amount: 100,
//       unit: Unit.FIXED,
//     },
//     {
//       id: 'WORN_BOOK',
//       name: 'Worn Book',
//       amount: 50,
//       unit: Unit.FIXED,
//     },
//     {
//       id: 'LATE_RETURN',
//       name: 'Late Return',
//       amount: 10000,
//       unit: Unit.PER_DAY,
//     },
//     {
//       id: 'LATE_PAYMENT',
//       name: 'Late Payment',
//       amount: 5000,
//       unit: Unit.PER_DAY,
//     },
//   ];

//   // Upsert policies (create if not exists, update if exists)
//   for (const policy of policies) {
//     await prisma.policy.upsert({
//       where: { id: policy.id },
//       update: {
//         name: policy.name,
//         amount: policy.amount,
//         unit: policy.unit,
//       },
//       create: policy,
//     });
//   }

//   console.log('✅ Policies seeded successfully!');
// }

// async function main() {
//   console.log('Starting seed...');
//   if (!DEFAULT_ADMIN_EMAIL || !DEFAULT_ADMIN_PASSWORD || !DEFAULT_ADMIN_FULLNAME) {
//     throw new Error('⚠️ Missing required admin environment variables in .env');
//   }

//   await seedAdmin();
//   await seedBookItems();
//   await seedPolicies();
// }

// main()
//   .then(async () => {
//     await prisma.$disconnect();
//   })
//   .catch(async e => {
//     console.error('❌ Error during seed:', e);
//     await prisma.$disconnect();
//     process.exit(1);
//   });



import { Condition, ItemStatus, PrismaClient, Role, Unit, UserStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

const DEFAULT_ADMIN_EMAIL = process.env.DEFAULT_ADMIN_EMAIL;
const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD;
const DEFAULT_ADMIN_FULLNAME = process.env.DEFAULT_ADMIN_FULLNAME;

async function seedAdmin() {
  console.log('Seeding default admin...');
  const existingAdmin = await prisma.user.findFirst({
    where: { role: Role.ADMIN, isDeleted: false },
  });

  if (existingAdmin) {
    console.log('Admin user already exists. Skipping admin seed.');
    return;
  }

  const hashedPassword = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD!, 12);
  await prisma.user.create({
    data: {
      fullName: DEFAULT_ADMIN_FULLNAME!,
      email: DEFAULT_ADMIN_EMAIL!,
      password: hashedPassword,
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
    },
  });
  console.log('✅ Default Admin user created successfully!');
}

async function seedBooks() {
  console.log('Seeding books from google-books.json...');

  const bookCount = await prisma.book.count();
  if (bookCount > 0) {
    console.log(`Books already seeded (${bookCount} records). Skipping book seed.`);
    return;
  }

  try {
    const filePath = path.join(__dirname, 'data-mock', 'google-books.json');
    const fileData = fs.readFileSync(filePath, 'utf-8');
    const rawBooks = JSON.parse(fileData);
    const booksToInsert = Array.isArray(rawBooks) ? rawBooks : rawBooks.items || [];

    if (booksToInsert.length === 0) {
      console.log('⚠️ No books found in JSON file.');
      return;
    }

    let successCount = 0;

    for (const book of booksToInsert) {
      // Bỏ qua nếu ISBN đã tồn tại (để tránh lỗi Unique Constraint)
      if (book.ISBN) {
        const existingBook = await prisma.book.findUnique({ where: { isbn: book.ISBN } });
        if (existingBook) continue;
      }

      // 1. Xử lý Author (Bảng Author dùng fullName)
      let authorRecord = await prisma.author.findFirst({
        where: { fullName: book.Author || 'Unknown Author' }
      });
      if (!authorRecord) {
        authorRecord = await prisma.author.create({
          data: { fullName: book.Author || 'Unknown Author' }
        });
      }

      // 2. Xử lý Category (Lấy danh mục đầu tiên, bảng Category dùng name)
      const categoryName = (book.category && book.category.length > 0) ? book.category[0] : 'General';
      let categoryRecord = await prisma.category.findFirst({
        where: { name: categoryName }
      });
      if (!categoryRecord) {
        categoryRecord = await prisma.category.create({
          data: { name: categoryName }
        });
      }

      // 3. Tạo Sách và liên kết với bảng trung gian BookCategory
      try {
        await prisma.book.create({
          data: {
            title: book.Title || 'Untitled Book',
            isbn: book.ISBN || `TEMP-${Math.random().toString(36).substring(7)}`,
            publishYear: book.Year ? parseInt(book.Year) : new Date().getFullYear(),
            publisher: book.Publisher || 'Unknown',
            language: book.language || 'vi',
            description: book.description || '',
            coverImageUrl: book.coverImageUrl || '',
            price: book.price ? parseFloat(book.price) : 0,
            
            authorId: authorRecord.id,
            
            // Đây là cú pháp để tự động chèn vào bảng trung gian BookCategory
            bookCategories: {
              create: [
                { categoryId: categoryRecord.id }
              ]
            }
          }
        });
        successCount++;
      } catch (err) {
         console.error(`⚠️ Failed to seed book: ${book.Title} - Skipped.`);
      }
    }
    console.log(`✅ ${successCount} Books seeded successfully with relations!`);
  } catch (error) {
    console.error('❌ Error seeding books:', error);
  }
}

async function seedBookItems() {
  console.log('Seeding physical book items...');
  const count = await prisma.bookItem.count();
  if (count > 0) {
    console.log(`Book items already seeded (${count} records). Skipping.`);
    return;
  }

  const books = await prisma.book.findMany({ select: { id: true } });
  if (books.length === 0) return;

  const bookItems = [];
  for (const book of books) {
    for (let itemNumber = 1; itemNumber <= 5; itemNumber++) {
      const code = `BK${book.id.toString().padStart(3, '0')}-${itemNumber.toString().padStart(2, '0')}`;
      const conditions = [Condition.NEW, Condition.GOOD, Condition.WORN, Condition.DAMAGED];
      const statuses = [ItemStatus.AVAILABLE, ItemStatus.ON_BORROW, ItemStatus.RESERVED];

      bookItems.push({
        bookId: book.id,
        code,
        condition: conditions[Math.floor(Math.random() * conditions.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        acquisitionDate: new Date(),
      });
    }
  }

  await prisma.bookItem.createMany({ data: bookItems, skipDuplicates: true });
  console.log(`✅ ${bookItems.length} Physical Book Items seeded successfully!`);
}

async function seedPolicies() {
  console.log('Seeding policies...');
  const policies = [
    { id: 'LOST_BOOK', name: 'Lost Book', amount: 100, unit: Unit.FIXED },
    { id: 'DAMAGED_BOOK', name: 'Severely Damaged Book', amount: 100, unit: Unit.FIXED },
    { id: 'WORN_BOOK', name: 'Worn Book', amount: 50, unit: Unit.FIXED },
    { id: 'LATE_RETURN', name: 'Late Return', amount: 10000, unit: Unit.PER_DAY },
    { id: 'LATE_PAYMENT', name: 'Late Payment', amount: 5000, unit: Unit.PER_DAY },
  ];

  for (const policy of policies) {
    await prisma.policy.upsert({
      where: { id: policy.id },
      update: { name: policy.name, amount: policy.amount, unit: policy.unit },
      create: policy,
    });
  }
  console.log('✅ Policies seeded successfully!');
}

async function main() {
  console.log('Starting seed...');
  if (!DEFAULT_ADMIN_EMAIL || !DEFAULT_ADMIN_PASSWORD || !DEFAULT_ADMIN_FULLNAME) {
    throw new Error('⚠️ Missing required admin environment variables in .env');
  }

  await seedAdmin();
  await seedBooks();      
  await seedBookItems();  
  await seedPolicies();
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async e => {
    console.error('❌ Error during seed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });