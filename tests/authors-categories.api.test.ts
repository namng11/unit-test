// /**
//  * Unit Test File: authors-categories.api.test.ts
//  * Scope       : src/app/api/authors/route.ts → GET, POST
//  *               src/app/api/categories/route.ts → GET, POST
//  * Framework   : Jest v29 + ts-jest
//  * CheckDB     : all Prisma calls mocked
//  */

// import { NextRequest } from 'next/server';

// jest.mock('@/lib/prisma', () => ({
//   prisma: {
//     author: {
//       findMany: jest.fn(),
//       count: jest.fn(),
//       create: jest.fn(),
//     },
//     category: {
//       findMany: jest.fn(),
//       count: jest.fn(),
//       create: jest.fn(),
//     },
//   },
// }));

// jest.mock('@/middleware/auth.middleware', () => ({
//   requireLibrarian: (handler: Function) => handler,
// }));

// import { POST as createAuthor, GET as getAuthors } from '@/app/api/authors/route';
// import { POST as createCategory, GET as getCategories } from '@/app/api/categories/route';
// import { prisma } from '@/lib/prisma';

// function makeRequest(url: string, method = 'GET', body?: object): NextRequest {
//   return new NextRequest(url, {
//     method,
//     headers: body ? { 'Content-Type': 'application/json' } : {},
//     body: body ? JSON.stringify(body) : undefined,
//   });
// }

// describe('Authors API – GET and POST', () => {
//   beforeEach(() => { jest.clearAllMocks(); });

//   it('GET /api/authors returns authors filtered by search', async () => {
//     const mockAuthors = [
//       {
//         id: 1,
//         fullName: 'Robert C. Martin',
//         bio: 'Clean Code author',
//         birthDate: new Date('1952-12-05'),
//         nationality: 'American',
//         isDeleted: false,
//         createdAt: new Date(),
//         updatedAt: new Date(),
//       },
//     ];

//     (prisma.author.findMany as jest.Mock).mockResolvedValue(mockAuthors);
//     (prisma.author.count as jest.Mock).mockResolvedValue(1);

//     const request = makeRequest('http://localhost:3000/api/authors?search=Martin&limit=5&page=1');
//     const response = await getAuthors(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(200);
//     expect(data.success).toBe(true);
//     expect(data.data.authors).toEqual(
//       mockAuthors.map(author => ({
//         ...author,
//         birthDate: author.birthDate.toISOString(),
//         createdAt: author.createdAt.toISOString(),
//         updatedAt: author.updatedAt.toISOString(),
//       }))
//     );
//     expect(data.data.pagination.total).toBe(1);

//     const findManyArgs = (prisma.author.findMany as jest.Mock).mock.calls[0][0];
//     expect(findManyArgs.where.OR).toBeDefined();
//   });

//   it('POST /api/authors creates a new author successfully', async () => {
//     const createdAuthor = {
//       id: 2,
//       fullName: 'Martin Fowler',
//       bio: 'Software engineer and author',
//       birthDate: new Date('1963-12-18'),
//       nationality: 'British',
//       isDeleted: false,
//       createdAt: new Date(),
//       updatedAt: new Date(),
//     };

//     (prisma.author.create as jest.Mock).mockResolvedValue(createdAuthor);

//     const request = makeRequest('http://localhost:3000/api/authors', 'POST', {
//       fullName: 'Martin Fowler',
//       bio: 'Software engineer and author',
//       birthDate: '1963-12-18',
//       nationality: 'British',
//     });

//     const response = await createAuthor(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(201);
//     expect(data.success).toBe(true);
//     expect(data.data.fullName).toBe('Martin Fowler');
//     expect((prisma.author.create as jest.Mock).mock.calls[0][0].data.fullName).toBe('Martin Fowler');
//   });
// });

// describe('Categories API – GET and POST', () => {
//   beforeEach(() => { jest.clearAllMocks(); });

//   it('GET /api/categories returns categories filtered by search', async () => {
//     const mockCategories = [
//       {
//         id: 1,
//         name: 'Software Engineering',
//         description: 'Books about software design and coding',
//         isDeleted: false,
//         createdAt: new Date(),
//         updatedAt: new Date(),
//       },
//     ];

//     (prisma.category.findMany as jest.Mock).mockResolvedValue(mockCategories);
//     (prisma.category.count as jest.Mock).mockResolvedValue(1);

//     const request = makeRequest('http://localhost:3000/api/categories?search=Software&limit=5&page=1');
//     const response = await getCategories(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(200);
//     expect(data.success).toBe(true);
//     expect(data.data.categories).toEqual(
//       mockCategories.map(category => ({
//         ...category,
//         createdAt: category.createdAt.toISOString(),
//         updatedAt: category.updatedAt.toISOString(),
//       }))
//     );
//     expect(data.data.pagination.total).toBe(1);

//     const findManyArgs = (prisma.category.findMany as jest.Mock).mock.calls[0][0];
//     expect(findManyArgs.where.OR).toBeDefined();
//   });

//   it('POST /api/categories creates a new category successfully', async () => {
//     const createdCategory = {
//       id: 2,
//       name: 'Programming',
//       description: 'Books about programming languages and techniques',
//       isDeleted: false,
//       createdAt: new Date(),
//       updatedAt: new Date(),
//     };

//     (prisma.category.create as jest.Mock).mockResolvedValue(createdCategory);

//     const request = makeRequest('http://localhost:3000/api/categories', 'POST', {
//       name: 'Programming',
//       description: 'Books about programming languages and techniques',
//     });

//     const response = await createCategory(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(201);
//     expect(data.success).toBe(true);
//     expect(data.data.name).toBe('Programming');
//     expect((prisma.category.create as jest.Mock).mock.calls[0][0].data.name).toBe('Programming');
//   });
// });




/**
 * Unit Test File : authors-categories_api_test.ts
 * Scope          : src/app/api/authors/route.ts    → GET getAuthors, POST createAuthor
 *                  src/app/api/categories/route.ts → GET getCategories, POST createCategory
 * Framework      : Jest v29 + ts-jest
 * CheckDB        : Tất cả Prisma calls được mock – không truy cập DB thật.
 *                  Verify DB thông qua mock.calls và mock.calls[0][0].
 * Rollback       : Không cần – mock hoàn toàn.
 *
 * Test Cases (khớp 1:1 với Excel sheet "U3. Authors & Categories"):
 * ── GET /api/authors ──────────────────────────────────────────────────────────
 *   UT_AU_01  → Trả danh sách tác giả lọc theo search, có phân trang
 *   UT_AU_03  → Trả mảng rỗng khi không có tác giả nào
 *   UT_AU_04  → Pagination mặc định page=1, limit=10
 * ── POST /api/authors ─────────────────────────────────────────────────────────
 *   UT_AU_02  → Tạo tác giả thành công
 *   UT_AU_05  → Từ chối khi thiếu fullName (required)
 * ── GET /api/categories ───────────────────────────────────────────────────────
 *   UT_CA_01  → Trả danh sách thể loại lọc theo search, có phân trang
 *   UT_CA_03  → Trả mảng rỗng khi không có thể loại nào
 *   UT_CA_04  → Pagination mặc định page=1, limit=10
 * ── POST /api/categories ──────────────────────────────────────────────────────
 *   UT_CA_02  → Tạo thể loại thành công
 *   UT_CA_05  → Từ chối khi thiếu name (required)
 */

import { NextRequest } from 'next/server';

// ─── Mock external dependencies ───────────────────────────────────────────────

jest.mock('@/lib/prisma', () => ({
  prisma: {
    author: {
      findMany: jest.fn(),
      count:    jest.fn(),
      create:   jest.fn(),
    },
    category: {
      findMany: jest.fn(),
      count:    jest.fn(),
      create:   jest.fn(),
    },
  },
}));

jest.mock('@/middleware/auth.middleware', () => ({
  requireLibrarian: (handler: Function) => handler,
}));

// ─── Import sau mock ──────────────────────────────────────────────────────────

import { POST as createAuthor, GET as getAuthors } from '@/app/api/authors/route';
import { POST as createCategory, GET as getCategories } from '@/app/api/categories/route';
import { prisma } from '@/lib/prisma';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeRequest(url: string, method = 'GET', body?: object): NextRequest {
  return new NextRequest(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
}

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const mockAuthor = {
  id: 1,
  fullName:    'Robert C. Martin',
  bio:         'Clean Code author',
  birthDate:   new Date('1952-12-05T00:00:00.000Z'),
  nationality: 'American',
  isDeleted:   false,
  createdAt:   new Date('2024-01-01T00:00:00.000Z'),
  updatedAt:   new Date('2024-01-01T00:00:00.000Z'),
};

const mockCategory = {
  id:          1,
  name:        'Software Engineering',
  description: 'Books about software design and coding',
  isDeleted:   false,
  createdAt:   new Date('2024-01-01T00:00:00.000Z'),
  updatedAt:   new Date('2024-01-01T00:00:00.000Z'),
};

// ════════════════════════════════════════════════════════════════════════════
// GET /api/authors – UT_AU_01, UT_AU_03, UT_AU_04
// ════════════════════════════════════════════════════════════════════════════
describe('GET /api/authors – getAuthors', () => {

  beforeEach(() => { jest.clearAllMocks(); });

  /**
   * UT_AU_01
   * Mục tiêu  : Trả danh sách tác giả lọc theo search, có phân trang
   * Input     : ?search=Martin&limit=5&page=1
   * Expected  : HTTP 200, data.authors[0].fullName='Robert C. Martin', pagination.total=1
   * CheckDB   : findManyArgs.where.OR defined (full-text search trên nhiều field)
   *             count.calls.length = 1
   */
  it('UT_AU_01 – trả danh sách tác giả lọc theo search, có phân trang', async () => {
    (prisma.author.findMany as jest.Mock).mockResolvedValue([mockAuthor]);
    (prisma.author.count    as jest.Mock).mockResolvedValue(1);

    const response = await getAuthors(
      makeRequest('http://localhost:3000/api/authors?search=Martin&limit=5&page=1')
    );
    const data = await response.json();

    // Assert response
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.authors).toHaveLength(1);
    expect(data.data.authors[0].fullName).toBe('Robert C. Martin');
    expect(data.data.pagination).toMatchObject({ page: 1, limit: 5, total: 1, totalPages: 1 });

    // CheckDB: findMany gọi với where.OR (search query)
    expect((prisma.author.findMany as jest.Mock).mock.calls.length).toBe(1);
    const findManyArgs = (prisma.author.findMany as jest.Mock).mock.calls[0][0];
    expect(findManyArgs.where.OR).toBeDefined();

    // CheckDB: count cũng được gọi để tính pagination
    expect((prisma.author.count as jest.Mock).mock.calls.length).toBe(1);
  });

  /**
   * UT_AU_03
   * Mục tiêu  : Trả mảng rỗng khi không có tác giả nào phù hợp
   * Input     : ?search=XYZ&page=1&limit=10
   * Expected  : HTTP 200, data.authors = [], pagination.total = 0
   */
  it('UT_AU_03 – trả mảng rỗng khi không có tác giả nào phù hợp', async () => {
    (prisma.author.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.author.count    as jest.Mock).mockResolvedValue(0);

    const response = await getAuthors(
      makeRequest('http://localhost:3000/api/authors?search=XYZ&page=1&limit=10')
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.authors).toEqual([]);
    expect(data.data.pagination.total).toBe(0);
    expect(data.data.pagination.totalPages).toBe(0);
  });

  /**
   * UT_AU_04
   * Mục tiêu  : Pagination mặc định page=1, limit=10 khi không truyền params
   * Expected  : pagination.page=1, pagination.limit=10
   * CheckDB   : findManyArgs.skip=0, take=10
   */
  it('UT_AU_04 – pagination mặc định page=1, limit=10', async () => {
    (prisma.author.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.author.count    as jest.Mock).mockResolvedValue(0);

    await getAuthors(makeRequest('http://localhost:3000/api/authors'));

    const findManyArgs = (prisma.author.findMany as jest.Mock).mock.calls[0][0];
    expect(findManyArgs.skip).toBe(0);
    expect(findManyArgs.take).toBe(10);
  });
});

// ════════════════════════════════════════════════════════════════════════════
// POST /api/authors – UT_AU_02, UT_AU_05
// ════════════════════════════════════════════════════════════════════════════
describe('POST /api/authors – createAuthor', () => {

  beforeEach(() => { jest.clearAllMocks(); });

  /**
   * UT_AU_02
   * Mục tiêu  : Tạo tác giả thành công
   * Input     : { fullName:'Martin Fowler', bio:'...', birthDate:'1963-12-18', nationality:'British' }
   * Expected  : HTTP 201, data.fullName = 'Martin Fowler'
   * CheckDB   : create.calls[0][0].data.fullName = 'Martin Fowler'
   * Rollback  : Không cần – DB mock
   */
  it('UT_AU_02 – tạo tác giả thành công', async () => {
    const createdAuthor = {
      id: 2, fullName: 'Martin Fowler',
      bio: 'Software engineer and author',
      birthDate: new Date('1963-12-18T00:00:00.000Z'),
      nationality: 'British',
      isDeleted: false,
      createdAt: new Date(), updatedAt: new Date(),
    };
    (prisma.author.create as jest.Mock).mockResolvedValue(createdAuthor);

    const response = await createAuthor(makeRequest(
      'http://localhost:3000/api/authors', 'POST', {
        fullName:    'Martin Fowler',
        bio:         'Software engineer and author',
        birthDate:   '1963-12-18',
        nationality: 'British',
      }
    ));
    const data = await response.json();

    // Assert HTTP 201
    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.fullName).toBe('Martin Fowler');

    // CheckDB: create gọi với đúng fullName
    expect((prisma.author.create as jest.Mock).mock.calls.length).toBe(1);
    const createArgs = (prisma.author.create as jest.Mock).mock.calls[0][0];
    expect(createArgs.data.fullName).toBe('Martin Fowler');
    expect(createArgs.data.nationality).toBe('British');
  });

  /**
   * UT_AU_05
   * Mục tiêu  : Từ chối khi thiếu fullName (required field)
   * Input     : { bio: 'Some bio' } ← thiếu fullName
   * Expected  : HTTP 400, success = false
   * CheckDB   : prisma.author.create KHÔNG được gọi
   */
  it('UT_AU_05 – từ chối khi thiếu fullName (required)', async () => {
    const response = await createAuthor(makeRequest(
      'http://localhost:3000/api/authors', 'POST', { bio: 'Some bio' }
    ));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);

    // CheckDB: create KHÔNG được gọi
    expect((prisma.author.create as jest.Mock).mock.calls.length).toBe(0);
  });
});

// ════════════════════════════════════════════════════════════════════════════
// GET /api/categories – UT_CA_01, UT_CA_03, UT_CA_04
// ════════════════════════════════════════════════════════════════════════════
describe('GET /api/categories – getCategories', () => {

  beforeEach(() => { jest.clearAllMocks(); });

  /**
   * UT_CA_01
   * Mục tiêu  : Trả danh sách thể loại lọc theo search, có phân trang
   * Input     : ?search=Software&limit=5&page=1
   * Expected  : HTTP 200, data.categories[0].name='Software Engineering', pagination.total=1
   * CheckDB   : findManyArgs.where.OR defined
   *             count.calls.length = 1
   */
  it('UT_CA_01 – trả danh sách thể loại lọc theo search, có phân trang', async () => {
    (prisma.category.findMany as jest.Mock).mockResolvedValue([mockCategory]);
    (prisma.category.count    as jest.Mock).mockResolvedValue(1);

    const response = await getCategories(
      makeRequest('http://localhost:3000/api/categories?search=Software&limit=5&page=1')
    );
    const data = await response.json();

    // Assert response
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.categories).toHaveLength(1);
    expect(data.data.categories[0].name).toBe('Software Engineering');
    expect(data.data.pagination).toMatchObject({ page: 1, limit: 5, total: 1, totalPages: 1 });

    // CheckDB: where.OR defined (search query)
    const findManyArgs = (prisma.category.findMany as jest.Mock).mock.calls[0][0];
    expect(findManyArgs.where.OR).toBeDefined();
    expect((prisma.category.count as jest.Mock).mock.calls.length).toBe(1);
  });

  /**
   * UT_CA_03
   * Mục tiêu  : Trả mảng rỗng khi không có thể loại nào phù hợp
   * Input     : ?search=XYZ&page=1&limit=10
   * Expected  : HTTP 200, data.categories = [], pagination.total = 0
   */
  it('UT_CA_03 – trả mảng rỗng khi không có thể loại nào phù hợp', async () => {
    (prisma.category.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.category.count    as jest.Mock).mockResolvedValue(0);

    const response = await getCategories(
      makeRequest('http://localhost:3000/api/categories?search=XYZ&page=1&limit=10')
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.categories).toEqual([]);
    expect(data.data.pagination.total).toBe(0);
  });

  /**
   * UT_CA_04
   * Mục tiêu  : Pagination mặc định page=1, limit=10 khi không truyền params
   * CheckDB   : findManyArgs.skip=0, take=10
   */
  it('UT_CA_04 – pagination mặc định page=1, limit=10', async () => {
    (prisma.category.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.category.count    as jest.Mock).mockResolvedValue(0);

    await getCategories(makeRequest('http://localhost:3000/api/categories'));

    const findManyArgs = (prisma.category.findMany as jest.Mock).mock.calls[0][0];
    expect(findManyArgs.skip).toBe(0);
    expect(findManyArgs.take).toBe(10);
  });
});

// ════════════════════════════════════════════════════════════════════════════
// POST /api/categories – UT_CA_02, UT_CA_05
// ════════════════════════════════════════════════════════════════════════════
describe('POST /api/categories – createCategory', () => {

  beforeEach(() => { jest.clearAllMocks(); });

  /**
   * UT_CA_02
   * Mục tiêu  : Tạo thể loại thành công
   * Input     : { name:'Programming', description:'Books about programming...' }
   * Expected  : HTTP 201, data.name = 'Programming'
   * CheckDB   : create.calls[0][0].data.name = 'Programming'
   * Rollback  : Không cần – DB mock
   */
  it('UT_CA_02 – tạo thể loại thành công', async () => {
    const createdCategory = {
      id: 2, name: 'Programming',
      description: 'Books about programming languages and techniques',
      isDeleted: false,
      createdAt: new Date(), updatedAt: new Date(),
    };
    (prisma.category.create as jest.Mock).mockResolvedValue(createdCategory);

    const response = await createCategory(makeRequest(
      'http://localhost:3000/api/categories', 'POST', {
        name:        'Programming',
        description: 'Books about programming languages and techniques',
      }
    ));
    const data = await response.json();

    // Assert HTTP 201
    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.name).toBe('Programming');

    // CheckDB: create gọi với đúng name
    expect((prisma.category.create as jest.Mock).mock.calls.length).toBe(1);
    const createArgs = (prisma.category.create as jest.Mock).mock.calls[0][0];
    expect(createArgs.data.name).toBe('Programming');
  });

  /**
   * UT_CA_05
   * Mục tiêu  : Từ chối khi thiếu name (required field)
   * Input     : { description: 'Some description' } ← thiếu name
   * Expected  : HTTP 400, success = false
   * CheckDB   : prisma.category.create KHÔNG được gọi
   */
  it('UT_CA_05 – từ chối khi thiếu name (required)', async () => {
    const response = await createCategory(makeRequest(
      'http://localhost:3000/api/categories', 'POST', { description: 'Some description' }
    ));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);

    // CheckDB: create KHÔNG được gọi
    expect((prisma.category.create as jest.Mock).mock.calls.length).toBe(0);
  });
});