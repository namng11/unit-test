// // // /**
// // //  * Unit Test File: book-items.api.test.ts
// // //  * Scope       : src/app/api/book-items/route.ts → GET, POST
// // //  * Framework   : Jest v29 + ts-jest
// // //  * CheckDB     : all Prisma calls mocked
// // //  */

// // // import { NextRequest } from 'next/server';

// // // jest.mock('@/lib/prisma', () => ({
// // //   prisma: {
// // //     bookItem: {
// // //       findMany: jest.fn(),
// // //       count: jest.fn(),
// // //       findUnique: jest.fn(),
// // //       create: jest.fn(),
// // //     },
// // //     book: {
// // //       findUnique: jest.fn(),
// // //     },
// // //   },
// // // }));

// // // jest.mock('@/middleware/auth.middleware', () => ({
// // //   requireLibrarian: (handler: Function) => handler,
// // // }));

// // // import { GET, POST } from '@/app/api/book-items/route';
// // // import { prisma } from '@/lib/prisma';

// // // function makeRequest(url: string): NextRequest {
// // //   return new NextRequest(url);
// // // }

// // // function makeJsonRequest(body: object) {
// // //   return {
// // //     json: async () => body,
// // //     headers: { get: () => null },
// // //   } as any;
// // // }

// // // describe('GET /api/book-items – book item catalog', () => {
// // //   beforeEach(() => { jest.clearAllMocks(); });

// // //   it('returns paginated book items and applies searchByCodeOnly filter', async () => {
// // //     const mockBookItems = [
// // //       {
// // //         id: 1,
// // //         bookId: 1,
// // //         code: 'BK-001-01',
// // //         condition: 'NEW',
// // //         status: 'AVAILABLE',
// // //         acquisitionDate: new Date('2024-01-15T00:00:00.000Z'),
// // //         createdAt: new Date('2024-01-15T00:00:00.000Z'),
// // //         updatedAt: new Date('2024-01-15T00:00:00.000Z'),
// // //         isDeleted: false,
// // //         book: {
// // //           id: 1,
// // //           title: 'Clean Code',
// // //           isbn: '978-0-13-468599-1',
// // //           coverImageUrl: null,
// // //           author: { id: 1, fullName: 'Robert C. Martin' },
// // //         },
// // //       },
// // //     ];

// // //     (prisma.bookItem.findMany as jest.Mock).mockResolvedValue(mockBookItems);
// // //     (prisma.bookItem.count as jest.Mock).mockResolvedValue(1);

// // //     const request = makeRequest('http://localhost:3000/api/book-items?search=BK-001&searchByCodeOnly=true&limit=10&page=1');
// // //     const response = await GET(request as any);
// // //     const data = await response.json();

// // //     expect(response.status).toBe(200);
// // //     expect(data.success).toBe(true);
// // //     expect(data.data.bookItems).toHaveLength(1);
// // //     expect(data.data.bookItems[0]).toEqual(
// // //       expect.objectContaining({
// // //         id: 1,
// // //         bookId: 1,
// // //         code: 'BK-001-01',
// // //         condition: 'NEW',
// // //         status: 'AVAILABLE',
// // //         acquisitionDate: '2024-01-15T00:00:00.000Z',
// // //         book: expect.objectContaining({ title: 'Clean Code' }),
// // //       })
// // //     );
// // //     expect(data.data.pagination.page).toBe(1);
// // //     expect(data.data.pagination.limit).toBe(10);
// // //     expect(data.data.pagination.total).toBe(1);

// // //     const findManyArgs = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
// // //     expect(findManyArgs.where).toEqual({
// // //       isDeleted: false,
// // //       code: { contains: 'BK-001' },
// // //     });
// // //   });

// // //   it('applies author/book/condition/status/acquisitionDate filters and sort order', async () => {
// // //     const mockBookItems = [
// // //       {
// // //         id: 2,
// // //         bookId: 3,
// // //         code: 'BK-002-01',
// // //         condition: 'GOOD',
// // //         status: 'BORROWED',
// // //         acquisitionDate: new Date('2024-05-10T00:00:00.000Z'),
// // //         createdAt: new Date('2024-05-10T00:00:00.000Z'),
// // //         updatedAt: new Date('2024-05-10T00:00:00.000Z'),
// // //         isDeleted: false,
// // //         book: {
// // //           id: 3,
// // //           title: 'Refactoring',
// // //           isbn: '978-0-201-48567-7',
// // //           coverImageUrl: null,
// // //           author: { id: 2, fullName: 'Martin Fowler' },
// // //         },
// // //       },
// // //     ];

// // //     (prisma.bookItem.findMany as jest.Mock).mockResolvedValue(mockBookItems);
// // //     (prisma.bookItem.count as jest.Mock).mockResolvedValue(1);

// // //     const request = makeRequest(
// // //       'http://localhost:3000/api/book-items?authorIds=2&bookIds=3&conditions=GOOD&statuses=BORROWED&acquisitionDateFrom=2024-01-01&acquisitionDateTo=2024-12-31&sortBy=code&sortOrder=asc&limit=5&page=2'
// // //     );
// // //     const response = await GET(request as any);
// // //     const data = await response.json();

// // //     expect(response.status).toBe(200);
// // //     expect(data.success).toBe(true);
// // //     expect(data.data.bookItems[0].code).toBe('BK-002-01');
// // //     expect(data.data.pagination.page).toBe(2);
// // //     expect(data.data.pagination.limit).toBe(5);
// // //     expect(data.data.pagination.total).toBe(1);

// // //     const findManyArgs = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
// // //     expect(findManyArgs.where.book).toEqual({ authorId: { in: [2] } });
// // //     expect(findManyArgs.where.bookId).toEqual({ in: [3] });
// // //     expect(findManyArgs.where.condition).toEqual({ in: ['GOOD'] });
// // //     expect(findManyArgs.orderBy).toEqual({ code: 'asc' });
// // //     expect(findManyArgs.where.acquisitionDate).toEqual({
// // //       gte: new Date('2024-01-01'),
// // //       lte: new Date('2024-12-31'),
// // //     });
// // //   });
// // // });

// // // describe('POST /api/book-items – createBookItem', () => {
// // //   beforeEach(() => { jest.clearAllMocks(); });

// // //   it('creates a new book item successfully', async () => {
// // //     const requestBody = {
// // //       bookId: 1,
// // //       code: ' BK-003-01 ',
// // //       condition: 'GOOD',
// // //       status: 'AVAILABLE',
// // //       acquisitionDate: '2024-01-20',
// // //     };

// // //     (prisma.book.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
// // //     (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);
// // //     (prisma.bookItem.create as jest.Mock).mockResolvedValue({
// // //       id: 3,
// // //       bookId: 1,
// // //       code: 'BK-003-01',
// // //       condition: 'GOOD',
// // //       status: 'AVAILABLE',
// // //       acquisitionDate: new Date('2024-01-20T00:00:00.000Z'),
// // //       createdAt: new Date('2024-01-20T00:00:00.000Z'),
// // //       updatedAt: new Date('2024-01-20T00:00:00.000Z'),
// // //       isDeleted: false,
// // //     });

// // //     const response = await POST(makeJsonRequest(requestBody));
// // //     const data = await response.json();

// // //     expect(response.status).toBe(201);
// // //     expect(data.success).toBe(true);
// // //     expect(data.data.code).toBe('BK-003-01');
// // //     expect((prisma.bookItem.create as jest.Mock).mock.calls[0][0].data.bookId).toBe(1);
// // //     expect((prisma.bookItem.create as jest.Mock).mock.calls[0][0].data.code).toBe('BK-003-01');
// // //   });

// // //   it('rejects when required fields are missing', async () => {
// // //     const response = await POST(makeJsonRequest({ bookId: 1, status: 'AVAILABLE' }));
// // //     const data = await response.json();

// // //     expect(response.status).toBe(400);
// // //     expect(data.success).toBe(false);
// // //     expect(data.error).toContain('code');
// // //     expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
// // //   });

// // //   it('rejects when bookId is invalid', async () => {
// // //     const response = await POST(makeJsonRequest({ bookId: 'abc', code: 'BK-004-01', condition: 'NEW' }));
// // //     const data = await response.json();

// // //     expect(response.status).toBe(400);
// // //     expect(data.success).toBe(false);
// // //     expect(data.error).toContain('Invalid bookId');
// // //     expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
// // //   });

// // //   it('rejects duplicate book copy code', async () => {
// // //     (prisma.book.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
// // //     (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue({ id: 5 });

// // //     const response = await POST(makeJsonRequest({ bookId: 1, code: 'BK-001-01', condition: 'GOOD' }));
// // //     const data = await response.json();

// // //     expect(response.status).toBe(400);
// // //     expect(data.success).toBe(false);
// // //     expect(data.error).toContain('Book copy code already exists');
// // //     expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
// // //   });
// // // });


// // /**
// //  * Unit Test File: book-items.api.test.ts
// //  * Scope       : src/app/api/book-items/route.ts → GET, POST
// //  * Framework   : Jest v29 + ts-jest
// //  * CheckDB     : all Prisma calls mocked
// //  */

// // import { NextRequest } from 'next/server';

// // jest.mock('@/lib/prisma', () => ({
// //   prisma: {
// //     bookItem: {
// //       findMany: jest.fn(),
// //       count: jest.fn(),
// //       findUnique: jest.fn(),
// //       create: jest.fn(),
// //     },
// //     book: {
// //       findUnique: jest.fn(),
// //     },
// //   },
// // }));

// // jest.mock('@/middleware/auth.middleware', () => ({
// //   requireLibrarian: (handler: Function) => handler,
// // }));

// // import { GET, POST } from '@/app/api/book-items/route';
// // import { prisma } from '@/lib/prisma';

// // function makeRequest(url: string): NextRequest {
// //   return new NextRequest(url);
// // }

// // function makeJsonRequest(body: object) {
// //   return {
// //     json: async () => body,
// //     headers: { get: () => null },
// //   } as any;
// // }

// // describe('GET /api/book-items', () => {
// //   beforeEach(() => {
// //     jest.clearAllMocks();
// //   });

// //   describe('success cases', () => {
// //     it('returns paginated book items and applies searchByCodeOnly filter', async () => {
// //       const mockBookItems = [
// //         {
// //           id: 1,
// //           bookId: 1,
// //           code: 'BK-001-01',
// //           condition: 'NEW',
// //           status: 'AVAILABLE',
// //           acquisitionDate: new Date('2024-01-15T00:00:00.000Z'),
// //           createdAt: new Date('2024-01-15T00:00:00.000Z'),
// //           updatedAt: new Date('2024-01-15T00:00:00.000Z'),
// //           isDeleted: false,
// //           book: {
// //             id: 1,
// //             title: 'Clean Code',
// //             isbn: '978-0-13-468599-1',
// //             coverImageUrl: null,
// //             author: {
// //               id: 1,
// //               fullName: 'Robert C. Martin',
// //             },
// //           },
// //         },
// //       ];

// //       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue(mockBookItems);
// //       (prisma.bookItem.count as jest.Mock).mockResolvedValue(1);

// //       const request = makeRequest(
// //         'http://localhost:3000/api/book-items?search=BK-001&searchByCodeOnly=true&limit=10&page=1'
// //       );

// //       const response = await GET(request as any);
// //       const data = await response.json();

// //       expect(response.status).toBe(200);
// //       expect(data.success).toBe(true);

// //       expect(data.data.bookItems).toHaveLength(1);

// //       expect(data.data.bookItems[0]).toEqual(
// //         expect.objectContaining({
// //           id: 1,
// //           code: 'BK-001-01',
// //           condition: 'NEW',
// //           status: 'AVAILABLE',
// //           acquisitionDate: '2024-01-15T00:00:00.000Z',
// //         })
// //       );

// //       expect(data.data.pagination).toEqual({
// //         page: 1,
// //         limit: 10,
// //         total: 1,
// //         totalPages: 1,
// //       });

// //       const findManyArgs =
// //         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

// //       expect(findManyArgs.where).toEqual({
// //         isDeleted: false,
// //         code: {
// //           contains: 'BK-001',
// //         },
// //       });

// //       expect(findManyArgs.skip).toBe(0);
// //       expect(findManyArgs.take).toBe(10);
// //     });

// //     it('returns empty array when no book items found', async () => {
// //       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
// //       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

// //       const response = await GET(
// //         makeRequest('http://localhost:3000/api/book-items')
// //       );

// //       const data = await response.json();

// //       expect(response.status).toBe(200);
// //       expect(data.success).toBe(true);
// //       expect(data.data.bookItems).toEqual([]);
// //       expect(data.data.pagination.total).toBe(0);
// //     });

// //     it('uses default pagination values', async () => {
// //       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
// //       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

// //       const response = await GET(
// //         makeRequest('http://localhost:3000/api/book-items')
// //       );

// //       const data = await response.json();

// //       expect(response.status).toBe(200);

// //       expect(data.data.pagination.page).toBe(1);
// //       expect(data.data.pagination.limit).toBe(10);

// //       const args =
// //         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

// //       expect(args.skip).toBe(0);
// //       expect(args.take).toBe(10);
// //     });
// //   });

// //   describe('query filters', () => {
// //     it('searches by code and title when searchByCodeOnly=false', async () => {
// //       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
// //       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

// //       await GET(
// //         makeRequest(
// //           'http://localhost:3000/api/book-items?search=Clean'
// //         )
// //       );

// //       const args =
// //         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

// //       expect(args.where.OR).toEqual([
// //         {
// //           code: {
// //             contains: 'Clean',
// //           },
// //         },
// //         {
// //           book: {
// //             title: {
// //               contains: 'Clean',
// //             },
// //           },
// //         },
// //       ]);
// //     });

// //     it('applies author/book/condition/status/acquisitionDate filters and sort order', async () => {
// //       const mockBookItems = [
// //         {
// //           id: 2,
// //           bookId: 3,
// //           code: 'BK-002-01',
// //           condition: 'GOOD',
// //           status: 'BORROWED',
// //           acquisitionDate: new Date('2024-05-10T00:00:00.000Z'),
// //           createdAt: new Date('2024-05-10T00:00:00.000Z'),
// //           updatedAt: new Date('2024-05-10T00:00:00.000Z'),
// //           isDeleted: false,
// //           book: {
// //             id: 3,
// //             title: 'Refactoring',
// //             isbn: '978-0-201-48567-7',
// //             coverImageUrl: null,
// //             author: {
// //               id: 2,
// //               fullName: 'Martin Fowler',
// //             },
// //           },
// //         },
// //       ];

// //       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue(mockBookItems);
// //       (prisma.bookItem.count as jest.Mock).mockResolvedValue(1);

// //       const request = makeRequest(
// //         'http://localhost:3000/api/book-items?authorIds=2&bookIds=3&conditions=GOOD&statuses=BORROWED&acquisitionDateFrom=2024-01-01&acquisitionDateTo=2024-12-31&sortBy=code&sortOrder=asc&limit=5&page=2'
// //       );

// //       const response = await GET(request as any);
// //       const data = await response.json();

// //       expect(response.status).toBe(200);
// //       expect(data.success).toBe(true);

// //       expect(data.data.bookItems[0].code).toBe('BK-002-01');

// //       expect(data.data.pagination.page).toBe(2);
// //       expect(data.data.pagination.limit).toBe(5);

// //       const findManyArgs =
// //         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

// //       expect(findManyArgs.where.book).toEqual({
// //         authorId: {
// //           in: [2],
// //         },
// //       });

// //       expect(findManyArgs.where.bookId).toEqual({
// //         in: [3],
// //       });

// //       expect(findManyArgs.where.condition).toEqual({
// //         in: ['GOOD'],
// //       });

// //       expect(findManyArgs.where.status).toEqual({
// //         in: ['BORROWED'],
// //       });

// //       expect(findManyArgs.where.acquisitionDate).toEqual({
// //         gte: new Date('2024-01-01'),
// //         lte: new Date('2024-12-31'),
// //       });

// //       expect(findManyArgs.orderBy).toEqual({
// //         code: 'asc',
// //       });

// //       expect(findManyArgs.skip).toBe(5);
// //       expect(findManyArgs.take).toBe(5);
// //     });

// //     it('supports multiple condition and status filters', async () => {
// //       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
// //       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

// //       await GET(
// //         makeRequest(
// //           'http://localhost:3000/api/book-items?conditions=GOOD,NEW&statuses=AVAILABLE,BORROWED'
// //         )
// //       );

// //       const args =
// //         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

// //       expect(args.where.condition).toEqual({
// //         in: ['GOOD', 'NEW'],
// //       });

// //       expect(args.where.status).toEqual({
// //         in: ['AVAILABLE', 'BORROWED'],
// //       });
// //     });

// //     it('supports descending sort order', async () => {
// //       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
// //       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

// //       await GET(
// //         makeRequest(
// //           'http://localhost:3000/api/book-items?sortBy=createdAt&sortOrder=desc'
// //         )
// //       );

// //       const args =
// //         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

// //       expect(args.orderBy).toEqual({
// //         createdAt: 'desc',
// //       });
// //     });

// //     it('always filters soft deleted records', async () => {
// //       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
// //       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

// //       await GET(
// //         makeRequest('http://localhost:3000/api/book-items')
// //       );

// //       const args =
// //         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

// //       expect(args.where.isDeleted).toBe(false);
// //     });

// //     it('includes related book and author data', async () => {
// //       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
// //       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

// //       await GET(
// //         makeRequest('http://localhost:3000/api/book-items')
// //       );

// //       const args =
// //         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

// //       expect(args.include).toEqual({
// //         book: {
// //           include: {
// //             author: true,
// //           },
// //         },
// //       });
// //     });
// //   });

// //   describe('error handling', () => {
// //     it('handles database errors gracefully', async () => {
// //       (prisma.bookItem.findMany as jest.Mock).mockRejectedValue(
// //         new Error('Database Error')
// //       );

// //       const response = await GET(
// //         makeRequest('http://localhost:3000/api/book-items')
// //       );

// //       const data = await response.json();

// //       expect(response.status).toBe(500);
// //       expect(data.success).toBe(false);
// //     });
// //   });
// // });

// // describe('POST /api/book-items', () => {
// //   beforeEach(() => {
// //     jest.clearAllMocks();
// //   });

// //   describe('success cases', () => {
// //     it('creates a new book item successfully', async () => {
// //       const requestBody = {
// //         bookId: 1,
// //         code: ' BK-003-01 ',
// //         condition: 'GOOD',
// //         status: 'AVAILABLE',
// //         acquisitionDate: '2024-01-20',
// //       };

// //       (prisma.book.findUnique as jest.Mock).mockResolvedValue({
// //         id: 1,
// //       });

// //       (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);

// //       (prisma.bookItem.create as jest.Mock).mockResolvedValue({
// //         id: 3,
// //         bookId: 1,
// //         code: 'BK-003-01',
// //         condition: 'GOOD',
// //         status: 'AVAILABLE',
// //         acquisitionDate: new Date('2024-01-20T00:00:00.000Z'),
// //         createdAt: new Date('2024-01-20T00:00:00.000Z'),
// //         updatedAt: new Date('2024-01-20T00:00:00.000Z'),
// //         isDeleted: false,
// //       });

// //       const response = await POST(makeJsonRequest(requestBody));
// //       const data = await response.json();

// //       expect(response.status).toBe(201);
// //       expect(data.success).toBe(true);

// //       expect(data.data.code).toBe('BK-003-01');

// //       const createArgs =
// //         (prisma.bookItem.create as jest.Mock).mock.calls[0][0];

// //       expect(createArgs.data.bookId).toBe(1);
// //       expect(createArgs.data.code).toBe('BK-003-01');
// //       expect(createArgs.data.condition).toBe('GOOD');
// //       expect(createArgs.data.status).toBe('AVAILABLE');
// //     });
// //   });

// //   describe('validation', () => {
// //     it('rejects when required fields are missing', async () => {
// //       const response = await POST(
// //         makeJsonRequest({
// //           bookId: 1,
// //           status: 'AVAILABLE',
// //         })
// //       );

// //       const data = await response.json();

// //       expect(response.status).toBe(400);
// //       expect(data.success).toBe(false);
// //       expect(data.error).toContain('code');

// //       expect(
// //         (prisma.bookItem.create as jest.Mock).mock.calls.length
// //       ).toBe(0);
// //     });

// //     it('rejects when bookId is invalid', async () => {
// //       const response = await POST(
// //         makeJsonRequest({
// //           bookId: 'abc',
// //           code: 'BK-004-01',
// //           condition: 'NEW',
// //         })
// //       );

// //       const data = await response.json();

// //       expect(response.status).toBe(400);
// //       expect(data.success).toBe(false);
// //       expect(data.error).toContain('Invalid bookId');
// //     });

// //     it('rejects when book does not exist', async () => {
// //       (prisma.book.findUnique as jest.Mock).mockResolvedValue(null);

// //       const response = await POST(
// //         makeJsonRequest({
// //           bookId: 999,
// //           code: 'BK-999-01',
// //           condition: 'NEW',
// //         })
// //       );

// //       const data = await response.json();

// //       expect(response.status).toBe(404);
// //       expect(data.success).toBe(false);
// //     });

// //     it('rejects invalid condition', async () => {
// //       const response = await POST(
// //         makeJsonRequest({
// //           bookId: 1,
// //           code: 'BK-005-01',
// //           condition: 'INVALID_CONDITION',
// //         })
// //       );

// //       const data = await response.json();

// //       expect(response.status).toBe(400);
// //       expect(data.success).toBe(false);
// //     });

// //     it('rejects invalid status', async () => {
// //       const response = await POST(
// //         makeJsonRequest({
// //           bookId: 1,
// //           code: 'BK-005-01',
// //           condition: 'GOOD',
// //           status: 'INVALID_STATUS',
// //         })
// //       );

// //       const data = await response.json();

// //       expect(response.status).toBe(400);
// //       expect(data.success).toBe(false);
// //     });

// //     it('rejects invalid acquisition date', async () => {
// //       const response = await POST(
// //         makeJsonRequest({
// //           bookId: 1,
// //           code: 'BK-005-01',
// //           condition: 'GOOD',
// //           acquisitionDate: 'invalid-date',
// //         })
// //       );

// //       const data = await response.json();

// //       expect(response.status).toBe(400);
// //       expect(data.success).toBe(false);
// //     });

// //     it('trims book item code before saving', async () => {
// //       (prisma.book.findUnique as jest.Mock).mockResolvedValue({
// //         id: 1,
// //       });

// //       (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);

// //       (prisma.bookItem.create as jest.Mock).mockResolvedValue({
// //         id: 10,
// //         code: 'BK-TRIM-01',
// //       });

// //       await POST(
// //         makeJsonRequest({
// //           bookId: 1,
// //           code: '   BK-TRIM-01   ',
// //           condition: 'GOOD',
// //         })
// //       );

// //       const createArgs =
// //         (prisma.bookItem.create as jest.Mock).mock.calls[0][0];

// //       expect(createArgs.data.code).toBe('BK-TRIM-01');
// //     });
// //   });

// //   describe('duplicate checks', () => {
// //     it('rejects duplicate book copy code', async () => {
// //       (prisma.book.findUnique as jest.Mock).mockResolvedValue({
// //         id: 1,
// //       });

// //       (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue({
// //         id: 5,
// //       });

// //       const response = await POST(
// //         makeJsonRequest({
// //           bookId: 1,
// //           code: 'BK-001-01',
// //           condition: 'GOOD',
// //         })
// //       );

// //       const data = await response.json();

// //       expect(response.status).toBe(400);
// //       expect(data.success).toBe(false);

// //       expect(data.error).toContain(
// //         'Book copy code already exists'
// //       );

// //       expect(
// //         (prisma.bookItem.create as jest.Mock).mock.calls.length
// //       ).toBe(0);
// //     });
// //   });

// //   describe('database errors', () => {
// //     it('handles prisma create errors gracefully', async () => {
// //       (prisma.book.findUnique as jest.Mock).mockResolvedValue({
// //         id: 1,
// //       });

// //       (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);

// //       (prisma.bookItem.create as jest.Mock).mockRejectedValue(
// //         new Error('Database Error')
// //       );

// //       const response = await POST(
// //         makeJsonRequest({
// //           bookId: 1,
// //           code: 'BK-ERROR-01',
// //           condition: 'GOOD',
// //         })
// //       );

// //       const data = await response.json();

// //       expect(response.status).toBe(500);
// //       expect(data.success).toBe(false);
// //     });
// //   });
// // });


// /**
//  * Unit Test File : book-items_api_test.ts
//  * Scope          : src/app/api/book-items/route.ts → GET listBookItems, POST createBookItem
//  * Framework      : Jest v29 + ts-jest
//  * CheckDB        : Tất cả Prisma calls được mock – không truy cập DB thật.
//  * Rollback       : Không cần – mock hoàn toàn.
//  *
//  * Test Cases (khớp 1:1 với Excel sheet "U2. Kho Sách & Bản sao"):
//  * ── GET ──────────────────────────────────────────────────────────────────────
//  *   UT_BI_01  → Phân trang cơ bản + searchByCodeOnly=true
//  *   UT_BI_02  → Trả mảng rỗng khi không có bản sao
//  *   UT_BI_03  → Pagination mặc định page=1, limit=10
//  *   UT_BI_04  → Search code + title khi searchByCodeOnly=false
//  *   UT_BI_05  → Multi-filter: authorIds, bookIds, conditions, statuses, date, sort
//  *   UT_BI_06  → Multi conditions+statuses comma-separated
//  *   UT_BI_07  → Sort order descending
//  *   UT_BI_08  → Luôn filter soft-deleted (isDeleted=false)
//  *   UT_BI_09  → Include related book và author data
//  *   UT_BI_10  → Xử lý DB error gracefully → HTTP 500
//  * ── POST ─────────────────────────────────────────────────────────────────────
//  *   UT_BI_11  → Tạo bản sao thành công, code được trim
//  *   UT_BI_12  → Từ chối khi thiếu code (required)
//  *   UT_BI_13  → Từ chối khi bookId không hợp lệ
//  *   UT_BI_14  → Từ chối khi sách không tồn tại (bookId=999)
//  *   UT_BI_15  → Từ chối condition không thuộc enum
//  *   UT_BI_16  → Từ chối status không thuộc enum
//  *   UT_BI_17  → Từ chối acquisitionDate không hợp lệ
//  *   UT_BI_18  → Từ chối khi code bản sao đã tồn tại (duplicate)
//  *   UT_BI_19  → Xử lý DB create error gracefully → HTTP 500
//  */

// import { NextRequest } from 'next/server';

// // ─── Mock external dependencies ───────────────────────────────────────────────

// jest.mock('@/lib/prisma', () => ({
//   prisma: {
//     bookItem: {
//       findMany:   jest.fn(),
//       count:      jest.fn(),
//       findUnique: jest.fn(),
//       create:     jest.fn(),
//     },
//     book: {
//       findUnique: jest.fn(),
//     },
//   },
// }));

// jest.mock('@/middleware/auth.middleware', () => ({
//   requireLibrarian: (handler: Function) => handler,
// }));

// // ─── Import sau mock ──────────────────────────────────────────────────────────

// import { GET, POST } from '@/app/api/book-items/route';
// import { prisma } from '@/lib/prisma';

// // ─── Helpers ──────────────────────────────────────────────────────────────────

// function makeRequest(url: string): NextRequest {
//   return new NextRequest(url);
// }

// function makeJsonRequest(body: object) {
//   return {
//     json:    async () => body,
//     headers: { get: () => null },
//   } as any;
// }

// // ─── Fixture ──────────────────────────────────────────────────────────────────

// const mockBookItem = {
//   id: 1, bookId: 1, code: 'BK-001-01',
//   condition: 'NEW', status: 'AVAILABLE',
//   acquisitionDate: new Date('2024-01-15T00:00:00.000Z'),
//   createdAt:       new Date('2024-01-15T00:00:00.000Z'),
//   updatedAt:       new Date('2024-01-15T00:00:00.000Z'),
//   isDeleted: false,
//   book: {
//     id: 1, title: 'Clean Code', isbn: '978-0-13-468599-1', coverImageUrl: null,
//     author: { id: 1, fullName: 'Robert C. Martin' },
//   },
// };

// // ════════════════════════════════════════════════════════════════════════════
// // GET /api/book-items – UT_BI_01 đến UT_BI_10
// // ════════════════════════════════════════════════════════════════════════════
// describe('GET /api/book-items – listBookItems', () => {

//   beforeEach(() => { jest.clearAllMocks(); });

//   /**
//    * UT_BI_01
//    * Mục tiêu  : Phân trang cơ bản + searchByCodeOnly=true chỉ filter code
//    * Input     : ?search=BK-001&searchByCodeOnly=true&limit=10&page=1
//    * Expected  : HTTP 200, bookItems[0].code='BK-001-01', pagination đúng
//    * CheckDB   : where = { isDeleted:false, code:{ contains:'BK-001' } }
//    *             skip=0, take=10
//    */
//   it('UT_BI_01 – phân trang cơ bản + searchByCodeOnly=true', async () => {
//     (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([mockBookItem]);
//     (prisma.bookItem.count  as jest.Mock).mockResolvedValue(1);

//     const response = await GET(makeRequest(
//       'http://localhost:3000/api/book-items?search=BK-001&searchByCodeOnly=true&limit=10&page=1'
//     ));
//     const data = await response.json();

//     expect(response.status).toBe(200);
//     expect(data.success).toBe(true);
//     expect(data.data.bookItems).toHaveLength(1);
//     expect(data.data.bookItems[0].code).toBe('BK-001-01');
//     expect(data.data.pagination).toEqual({ page: 1, limit: 10, total: 1, totalPages: 1 });

//     // CheckDB
//     const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
//     expect(args.where).toEqual({ isDeleted: false, code: { contains: 'BK-001' } });
//     expect(args.skip).toBe(0);
//     expect(args.take).toBe(10);
//   });

//   /**
//    * UT_BI_02
//    * Mục tiêu  : Trả mảng rỗng khi không có bản sao nào
//    * Expected  : HTTP 200, bookItems = [], pagination.total = 0
//    */
//   it('UT_BI_02 – trả mảng rỗng khi không có bản sao nào', async () => {
//     (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//     (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

//     const response = await GET(makeRequest('http://localhost:3000/api/book-items'));
//     const data = await response.json();

//     expect(response.status).toBe(200);
//     expect(data.data.bookItems).toEqual([]);
//     expect(data.data.pagination.total).toBe(0);
//   });

//   /**
//    * UT_BI_03
//    * Mục tiêu  : Pagination mặc định page=1, limit=10 khi không truyền params
//    * CheckDB   : skip=0, take=10
//    */
//   it('UT_BI_03 – pagination mặc định page=1, limit=10', async () => {
//     (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//     (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

//     const response = await GET(makeRequest('http://localhost:3000/api/book-items'));
//     const data = await response.json();

//     expect(data.data.pagination.page).toBe(1);
//     expect(data.data.pagination.limit).toBe(10);

//     const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
//     expect(args.skip).toBe(0);
//     expect(args.take).toBe(10);
//   });

//   /**
//    * UT_BI_04
//    * Mục tiêu  : Search code + title khi searchByCodeOnly=false (default)
//    * CheckDB   : where.OR = [{ code:{contains} }, { book:{title:{contains}} }]
//    */
//   it('UT_BI_04 – search code + title khi searchByCodeOnly=false', async () => {
//     (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//     (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

//     await GET(makeRequest('http://localhost:3000/api/book-items?search=Clean'));

//     const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
//     expect(args.where.OR).toEqual([
//       { code: { contains: 'Clean' } },
//       { book: { title: { contains: 'Clean' } } },
//     ]);
//   });

//   /**
//    * UT_BI_05
//    * Mục tiêu  : Multi-filter: authorIds, bookIds, conditions, statuses, date range, sort asc
//    * Input     : ?authorIds=2&bookIds=3&conditions=GOOD&statuses=BORROWED&...
//    * CheckDB   : Tất cả filter được apply đúng vào where query
//    */
//   it('UT_BI_05 – multi-filter: authorIds, bookIds, conditions, statuses, date range, sort asc', async () => {
//     (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([{ ...mockBookItem, id: 2, bookId: 3, code: 'BK-002-01', condition: 'GOOD', status: 'BORROWED' }]);
//     (prisma.bookItem.count  as jest.Mock).mockResolvedValue(1);

//     const response = await GET(makeRequest(
//       'http://localhost:3000/api/book-items?authorIds=2&bookIds=3&conditions=GOOD&statuses=BORROWED' +
//       '&acquisitionDateFrom=2024-01-01&acquisitionDateTo=2024-12-31&sortBy=code&sortOrder=asc&limit=5&page=2'
//     ));
//     const data = await response.json();

//     expect(response.status).toBe(200);
//     expect(data.data.bookItems[0].code).toBe('BK-002-01');
//     expect(data.data.pagination.page).toBe(2);
//     expect(data.data.pagination.limit).toBe(5);

//     const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
//     expect(args.where.book).toEqual({ authorId: { in: [2] } });
//     expect(args.where.bookId).toEqual({ in: [3] });
//     expect(args.where.condition).toEqual({ in: ['GOOD'] });
//     expect(args.where.status).toEqual({ in: ['BORROWED'] });
//     expect(args.where.acquisitionDate).toEqual({
//       gte: new Date('2024-01-01'),
//       lte: new Date('2024-12-31'),
//     });
//     expect(args.orderBy).toEqual({ code: 'asc' });
//     expect(args.skip).toBe(5);
//     expect(args.take).toBe(5);
//   });

//   /**
//    * UT_BI_06
//    * Mục tiêu  : Multi conditions+statuses (comma-separated) parse thành mảng
//    * Input     : ?conditions=GOOD,NEW&statuses=AVAILABLE,BORROWED
//    * CheckDB   : condition={in:['GOOD','NEW']}, status={in:['AVAILABLE','BORROWED']}
//    */
//   it('UT_BI_06 – multi conditions và statuses comma-separated', async () => {
//     (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//     (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

//     await GET(makeRequest('http://localhost:3000/api/book-items?conditions=GOOD,NEW&statuses=AVAILABLE,BORROWED'));

//     const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
//     expect(args.where.condition).toEqual({ in: ['GOOD', 'NEW'] });
//     expect(args.where.status).toEqual({ in: ['AVAILABLE', 'BORROWED'] });
//   });

//   /**
//    * UT_BI_07
//    * Mục tiêu  : Sort order descending
//    * Input     : ?sortBy=createdAt&sortOrder=desc
//    * CheckDB   : orderBy = { createdAt: 'desc' }
//    */
//   it('UT_BI_07 – sort order descending', async () => {
//     (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//     (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

//     await GET(makeRequest('http://localhost:3000/api/book-items?sortBy=createdAt&sortOrder=desc'));

//     const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
//     expect(args.orderBy).toEqual({ createdAt: 'desc' });
//   });

//   /**
//    * UT_BI_08
//    * Mục tiêu  : Luôn filter soft-deleted (isDeleted=false)
//    * CheckDB   : findManyArgs.where.isDeleted = false luôn luôn
//    */
//   it('UT_BI_08 – luôn filter soft-deleted records (isDeleted=false)', async () => {
//     (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//     (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

//     await GET(makeRequest('http://localhost:3000/api/book-items'));

//     const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
//     expect(args.where.isDeleted).toBe(false);
//   });

//   /**
//    * UT_BI_09
//    * Mục tiêu  : Include related book và author data trong query
//    * CheckDB   : include = { book: { include: { author: true } } }
//    */
//   it('UT_BI_09 – include related book và author data', async () => {
//     (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//     (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

//     await GET(makeRequest('http://localhost:3000/api/book-items'));

//     const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
//     expect(args.include).toEqual({ book: { include: { author: true } } });
//   });

//   /**
//    * UT_BI_10
//    * Mục tiêu  : Xử lý DB error gracefully → HTTP 500
//    * Input     : Mock findMany → throw Error('Database Error')
//    * Expected  : HTTP 500, success = false
//    */
//   it('UT_BI_10 – xử lý DB error gracefully → HTTP 500', async () => {
//     (prisma.bookItem.findMany as jest.Mock).mockRejectedValue(new Error('Database Error'));

//     const response = await GET(makeRequest('http://localhost:3000/api/book-items'));
//     const data = await response.json();

//     expect(response.status).toBe(500);
//     expect(data.success).toBe(false);
//   });
// });

// // ════════════════════════════════════════════════════════════════════════════
// // POST /api/book-items – UT_BI_11 đến UT_BI_19
// // ════════════════════════════════════════════════════════════════════════════
// describe('POST /api/book-items – createBookItem', () => {

//   beforeEach(() => { jest.clearAllMocks(); });

//   /**
//    * UT_BI_11
//    * Mục tiêu  : Tạo bản sao thành công, code được trim trước khi lưu
//    * Input     : { bookId:1, code:' BK-003-01 ', condition:'GOOD', ... }
//    * Expected  : HTTP 201, data.code = 'BK-003-01'
//    * CheckDB   : create.calls[0][0].data.code = 'BK-003-01' (trimmed)
//    */
//   it('UT_BI_11 – tạo bản sao thành công, code được trim', async () => {
//     (prisma.book.findUnique    as jest.Mock).mockResolvedValue({ id: 1 });
//     (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);
//     (prisma.bookItem.create    as jest.Mock).mockResolvedValue({
//       id: 3, bookId: 1, code: 'BK-003-01', condition: 'GOOD', status: 'AVAILABLE',
//       acquisitionDate: new Date('2024-01-20T00:00:00.000Z'),
//       createdAt: new Date(), updatedAt: new Date(), isDeleted: false,
//     });

//     const response = await POST(makeJsonRequest({
//       bookId: 1, code: ' BK-003-01 ', condition: 'GOOD',
//       status: 'AVAILABLE', acquisitionDate: '2024-01-20',
//     }));
//     const data = await response.json();

//     expect(response.status).toBe(201);
//     expect(data.success).toBe(true);
//     expect(data.data.code).toBe('BK-003-01');

//     // CheckDB
//     const createArgs = (prisma.bookItem.create as jest.Mock).mock.calls[0][0];
//     expect(createArgs.data.code).toBe('BK-003-01');    // trimmed
//     expect(createArgs.data.bookId).toBe(1);
//     expect(createArgs.data.condition).toBe('GOOD');
//   });

//   /**
//    * UT_BI_12
//    * Mục tiêu  : Từ chối khi thiếu trường code (required)
//    * Input     : { bookId:1, status:'AVAILABLE' } ← thiếu code
//    * Expected  : HTTP 400, error chứa 'code'
//    * CheckDB   : bookItem.create.calls.length === 0
//    */
//   it('UT_BI_12 – từ chối khi thiếu trường code (required)', async () => {
//     const response = await POST(makeJsonRequest({ bookId: 1, status: 'AVAILABLE' }));
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect(data.error).toContain('code');
//     expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BI_13
//    * Mục tiêu  : Từ chối khi bookId không hợp lệ (='abc')
//    * Input     : { bookId:'abc', code:'BK-004-01', condition:'NEW' }
//    * Expected  : HTTP 400, error chứa 'Invalid bookId'
//    */
//   it('UT_BI_13 – từ chối khi bookId không hợp lệ (="abc")', async () => {
//     const response = await POST(makeJsonRequest({ bookId: 'abc', code: 'BK-004-01', condition: 'NEW' }));
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect(data.error).toContain('Invalid bookId');
//   });

//   /**
//    * UT_BI_14
//    * Mục tiêu  : Từ chối khi sách không tồn tại (bookId=999)
//    * Input     : { bookId:999, code:'BK-999-01', condition:'NEW' }
//    * Expected  : HTTP 404, success = false
//    * CheckDB   : book.findUnique → null → NotFoundError
//    */
//   it('UT_BI_14 – từ chối khi sách không tồn tại (bookId=999)', async () => {
//     (prisma.book.findUnique as jest.Mock).mockResolvedValue(null);

//     const response = await POST(makeJsonRequest({ bookId: 999, code: 'BK-999-01', condition: 'NEW' }));
//     const data = await response.json();

//     expect(response.status).toBe(404);
//     expect(data.success).toBe(false);
//     expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BI_15
//    * Mục tiêu  : Từ chối condition không thuộc enum
//    * Input     : { bookId:1, code:'BK-005-01', condition:'INVALID_CONDITION' }
//    * Expected  : HTTP 400, success = false
//    */
//   it('UT_BI_15 – từ chối condition không thuộc enum', async () => {
//     const response = await POST(makeJsonRequest({ bookId: 1, code: 'BK-005-01', condition: 'INVALID_CONDITION' }));
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BI_16
//    * Mục tiêu  : Từ chối status không thuộc enum
//    * Input     : { bookId:1, code:'BK-005-01', condition:'GOOD', status:'INVALID_STATUS' }
//    * Expected  : HTTP 400, success = false
//    */
//   it('UT_BI_16 – từ chối status không thuộc enum', async () => {
//     const response = await POST(makeJsonRequest({
//       bookId: 1, code: 'BK-005-01', condition: 'GOOD', status: 'INVALID_STATUS',
//     }));
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//   });

//   /**
//    * UT_BI_17
//    * Mục tiêu  : Từ chối acquisitionDate không hợp lệ
//    * Input     : { bookId:1, code:'BK-005-01', condition:'GOOD', acquisitionDate:'invalid-date' }
//    * Expected  : HTTP 400, success = false
//    */
//   it('UT_BI_17 – từ chối acquisitionDate không hợp lệ', async () => {
//     const response = await POST(makeJsonRequest({
//       bookId: 1, code: 'BK-005-01', condition: 'GOOD', acquisitionDate: 'invalid-date',
//     }));
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//   });

//   /**
//    * UT_BI_18
//    * Mục tiêu  : Từ chối khi code bản sao đã tồn tại (duplicate)
//    * Input     : { bookId:1, code:'BK-001-01', condition:'GOOD' }
//    * Expected  : HTTP 400, error chứa 'Book copy code already exists'
//    * CheckDB   : bookItem.findUnique → {id:5} → DuplicateError
//    *             bookItem.create.calls.length === 0
//    */
//   it('UT_BI_18 – từ chối khi code bản sao đã tồn tại (duplicate)', async () => {
//     (prisma.book.findUnique    as jest.Mock).mockResolvedValue({ id: 1 });
//     (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue({ id: 5 }); // đã tồn tại

//     const response = await POST(makeJsonRequest({ bookId: 1, code: 'BK-001-01', condition: 'GOOD' }));
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect(data.error).toContain('Book copy code already exists');
//     expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BI_19
//    * Mục tiêu  : Xử lý DB create error gracefully → HTTP 500
//    * Input     : Mock prisma.bookItem.create → throw Error('Database Error')
//    * Expected  : HTTP 500, success = false
//    */
//   it('UT_BI_19 – xử lý DB create error gracefully → HTTP 500', async () => {
//     (prisma.book.findUnique    as jest.Mock).mockResolvedValue({ id: 1 });
//     (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);
//     (prisma.bookItem.create    as jest.Mock).mockRejectedValue(new Error('Database Error'));

//     const response = await POST(makeJsonRequest({ bookId: 1, code: 'BK-ERROR-01', condition: 'GOOD' }));
//     const data = await response.json();

//     expect(response.status).toBe(500);
//     expect(data.success).toBe(false);
//   });
// });
// // /**
// //  * Unit Test File: book-items.api.test.ts
// //  * Scope       : src/app/api/book-items/route.ts → GET, POST
// //  * Framework   : Jest v29 + ts-jest
// //  * CheckDB     : all Prisma calls mocked
// //  */

// // import { NextRequest } from 'next/server';

// // jest.mock('@/lib/prisma', () => ({
// //   prisma: {
// //     bookItem: {
// //       findMany: jest.fn(),
// //       count: jest.fn(),
// //       findUnique: jest.fn(),
// //       create: jest.fn(),
// //     },
// //     book: {
// //       findUnique: jest.fn(),
// //     },
// //   },
// // }));

// // jest.mock('@/middleware/auth.middleware', () => ({
// //   requireLibrarian: (handler: Function) => handler,
// // }));

// // import { GET, POST } from '@/app/api/book-items/route';
// // import { prisma } from '@/lib/prisma';

// // function makeRequest(url: string): NextRequest {
// //   return new NextRequest(url);
// // }

// // function makeJsonRequest(body: object) {
// //   return {
// //     json: async () => body,
// //     headers: { get: () => null },
// //   } as any;
// // }

// // describe('GET /api/book-items – book item catalog', () => {
// //   beforeEach(() => { jest.clearAllMocks(); });

// //   it('returns paginated book items and applies searchByCodeOnly filter', async () => {
// //     const mockBookItems = [
// //       {
// //         id: 1,
// //         bookId: 1,
// //         code: 'BK-001-01',
// //         condition: 'NEW',
// //         status: 'AVAILABLE',
// //         acquisitionDate: new Date('2024-01-15T00:00:00.000Z'),
// //         createdAt: new Date('2024-01-15T00:00:00.000Z'),
// //         updatedAt: new Date('2024-01-15T00:00:00.000Z'),
// //         isDeleted: false,
// //         book: {
// //           id: 1,
// //           title: 'Clean Code',
// //           isbn: '978-0-13-468599-1',
// //           coverImageUrl: null,
// //           author: { id: 1, fullName: 'Robert C. Martin' },
// //         },
// //       },
// //     ];

// //     (prisma.bookItem.findMany as jest.Mock).mockResolvedValue(mockBookItems);
// //     (prisma.bookItem.count as jest.Mock).mockResolvedValue(1);

// //     const request = makeRequest('http://localhost:3000/api/book-items?search=BK-001&searchByCodeOnly=true&limit=10&page=1');
// //     const response = await GET(request as any);
// //     const data = await response.json();

// //     expect(response.status).toBe(200);
// //     expect(data.success).toBe(true);
// //     expect(data.data.bookItems).toHaveLength(1);
// //     expect(data.data.bookItems[0]).toEqual(
// //       expect.objectContaining({
// //         id: 1,
// //         bookId: 1,
// //         code: 'BK-001-01',
// //         condition: 'NEW',
// //         status: 'AVAILABLE',
// //         acquisitionDate: '2024-01-15T00:00:00.000Z',
// //         book: expect.objectContaining({ title: 'Clean Code' }),
// //       })
// //     );
// //     expect(data.data.pagination.page).toBe(1);
// //     expect(data.data.pagination.limit).toBe(10);
// //     expect(data.data.pagination.total).toBe(1);

// //     const findManyArgs = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
// //     expect(findManyArgs.where).toEqual({
// //       isDeleted: false,
// //       code: { contains: 'BK-001' },
// //     });
// //   });

// //   it('applies author/book/condition/status/acquisitionDate filters and sort order', async () => {
// //     const mockBookItems = [
// //       {
// //         id: 2,
// //         bookId: 3,
// //         code: 'BK-002-01',
// //         condition: 'GOOD',
// //         status: 'BORROWED',
// //         acquisitionDate: new Date('2024-05-10T00:00:00.000Z'),
// //         createdAt: new Date('2024-05-10T00:00:00.000Z'),
// //         updatedAt: new Date('2024-05-10T00:00:00.000Z'),
// //         isDeleted: false,
// //         book: {
// //           id: 3,
// //           title: 'Refactoring',
// //           isbn: '978-0-201-48567-7',
// //           coverImageUrl: null,
// //           author: { id: 2, fullName: 'Martin Fowler' },
// //         },
// //       },
// //     ];

// //     (prisma.bookItem.findMany as jest.Mock).mockResolvedValue(mockBookItems);
// //     (prisma.bookItem.count as jest.Mock).mockResolvedValue(1);

// //     const request = makeRequest(
// //       'http://localhost:3000/api/book-items?authorIds=2&bookIds=3&conditions=GOOD&statuses=BORROWED&acquisitionDateFrom=2024-01-01&acquisitionDateTo=2024-12-31&sortBy=code&sortOrder=asc&limit=5&page=2'
// //     );
// //     const response = await GET(request as any);
// //     const data = await response.json();

// //     expect(response.status).toBe(200);
// //     expect(data.success).toBe(true);
// //     expect(data.data.bookItems[0].code).toBe('BK-002-01');
// //     expect(data.data.pagination.page).toBe(2);
// //     expect(data.data.pagination.limit).toBe(5);
// //     expect(data.data.pagination.total).toBe(1);

// //     const findManyArgs = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
// //     expect(findManyArgs.where.book).toEqual({ authorId: { in: [2] } });
// //     expect(findManyArgs.where.bookId).toEqual({ in: [3] });
// //     expect(findManyArgs.where.condition).toEqual({ in: ['GOOD'] });
// //     expect(findManyArgs.orderBy).toEqual({ code: 'asc' });
// //     expect(findManyArgs.where.acquisitionDate).toEqual({
// //       gte: new Date('2024-01-01'),
// //       lte: new Date('2024-12-31'),
// //     });
// //   });
// // });

// // describe('POST /api/book-items – createBookItem', () => {
// //   beforeEach(() => { jest.clearAllMocks(); });

// //   it('creates a new book item successfully', async () => {
// //     const requestBody = {
// //       bookId: 1,
// //       code: ' BK-003-01 ',
// //       condition: 'GOOD',
// //       status: 'AVAILABLE',
// //       acquisitionDate: '2024-01-20',
// //     };

// //     (prisma.book.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
// //     (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);
// //     (prisma.bookItem.create as jest.Mock).mockResolvedValue({
// //       id: 3,
// //       bookId: 1,
// //       code: 'BK-003-01',
// //       condition: 'GOOD',
// //       status: 'AVAILABLE',
// //       acquisitionDate: new Date('2024-01-20T00:00:00.000Z'),
// //       createdAt: new Date('2024-01-20T00:00:00.000Z'),
// //       updatedAt: new Date('2024-01-20T00:00:00.000Z'),
// //       isDeleted: false,
// //     });

// //     const response = await POST(makeJsonRequest(requestBody));
// //     const data = await response.json();

// //     expect(response.status).toBe(201);
// //     expect(data.success).toBe(true);
// //     expect(data.data.code).toBe('BK-003-01');
// //     expect((prisma.bookItem.create as jest.Mock).mock.calls[0][0].data.bookId).toBe(1);
// //     expect((prisma.bookItem.create as jest.Mock).mock.calls[0][0].data.code).toBe('BK-003-01');
// //   });

// //   it('rejects when required fields are missing', async () => {
// //     const response = await POST(makeJsonRequest({ bookId: 1, status: 'AVAILABLE' }));
// //     const data = await response.json();

// //     expect(response.status).toBe(400);
// //     expect(data.success).toBe(false);
// //     expect(data.error).toContain('code');
// //     expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
// //   });

// //   it('rejects when bookId is invalid', async () => {
// //     const response = await POST(makeJsonRequest({ bookId: 'abc', code: 'BK-004-01', condition: 'NEW' }));
// //     const data = await response.json();

// //     expect(response.status).toBe(400);
// //     expect(data.success).toBe(false);
// //     expect(data.error).toContain('Invalid bookId');
// //     expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
// //   });

// //   it('rejects duplicate book copy code', async () => {
// //     (prisma.book.findUnique as jest.Mock).mockResolvedValue({ id: 1 });
// //     (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue({ id: 5 });

// //     const response = await POST(makeJsonRequest({ bookId: 1, code: 'BK-001-01', condition: 'GOOD' }));
// //     const data = await response.json();

// //     expect(response.status).toBe(400);
// //     expect(data.success).toBe(false);
// //     expect(data.error).toContain('Book copy code already exists');
// //     expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
// //   });
// // });


// /**
//  * Unit Test File: book-items.api.test.ts
//  * Scope       : src/app/api/book-items/route.ts → GET, POST
//  * Framework   : Jest v29 + ts-jest
//  * CheckDB     : all Prisma calls mocked
//  */

// import { NextRequest } from 'next/server';

// jest.mock('@/lib/prisma', () => ({
//   prisma: {
//     bookItem: {
//       findMany: jest.fn(),
//       count: jest.fn(),
//       findUnique: jest.fn(),
//       create: jest.fn(),
//     },
//     book: {
//       findUnique: jest.fn(),
//     },
//   },
// }));

// jest.mock('@/middleware/auth.middleware', () => ({
//   requireLibrarian: (handler: Function) => handler,
// }));

// import { GET, POST } from '@/app/api/book-items/route';
// import { prisma } from '@/lib/prisma';

// function makeRequest(url: string): NextRequest {
//   return new NextRequest(url);
// }

// function makeJsonRequest(body: object) {
//   return {
//     json: async () => body,
//     headers: { get: () => null },
//   } as any;
// }

// describe('GET /api/book-items', () => {
//   beforeEach(() => {
//     jest.clearAllMocks();
//   });

//   describe('success cases', () => {
//     it('returns paginated book items and applies searchByCodeOnly filter', async () => {
//       const mockBookItems = [
//         {
//           id: 1,
//           bookId: 1,
//           code: 'BK-001-01',
//           condition: 'NEW',
//           status: 'AVAILABLE',
//           acquisitionDate: new Date('2024-01-15T00:00:00.000Z'),
//           createdAt: new Date('2024-01-15T00:00:00.000Z'),
//           updatedAt: new Date('2024-01-15T00:00:00.000Z'),
//           isDeleted: false,
//           book: {
//             id: 1,
//             title: 'Clean Code',
//             isbn: '978-0-13-468599-1',
//             coverImageUrl: null,
//             author: {
//               id: 1,
//               fullName: 'Robert C. Martin',
//             },
//           },
//         },
//       ];

//       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue(mockBookItems);
//       (prisma.bookItem.count as jest.Mock).mockResolvedValue(1);

//       const request = makeRequest(
//         'http://localhost:3000/api/book-items?search=BK-001&searchByCodeOnly=true&limit=10&page=1'
//       );

//       const response = await GET(request as any);
//       const data = await response.json();

//       expect(response.status).toBe(200);
//       expect(data.success).toBe(true);

//       expect(data.data.bookItems).toHaveLength(1);

//       expect(data.data.bookItems[0]).toEqual(
//         expect.objectContaining({
//           id: 1,
//           code: 'BK-001-01',
//           condition: 'NEW',
//           status: 'AVAILABLE',
//           acquisitionDate: '2024-01-15T00:00:00.000Z',
//         })
//       );

//       expect(data.data.pagination).toEqual({
//         page: 1,
//         limit: 10,
//         total: 1,
//         totalPages: 1,
//       });

//       const findManyArgs =
//         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

//       expect(findManyArgs.where).toEqual({
//         isDeleted: false,
//         code: {
//           contains: 'BK-001',
//         },
//       });

//       expect(findManyArgs.skip).toBe(0);
//       expect(findManyArgs.take).toBe(10);
//     });

//     it('returns empty array when no book items found', async () => {
//       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

//       const response = await GET(
//         makeRequest('http://localhost:3000/api/book-items')
//       );

//       const data = await response.json();

//       expect(response.status).toBe(200);
//       expect(data.success).toBe(true);
//       expect(data.data.bookItems).toEqual([]);
//       expect(data.data.pagination.total).toBe(0);
//     });

//     it('uses default pagination values', async () => {
//       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

//       const response = await GET(
//         makeRequest('http://localhost:3000/api/book-items')
//       );

//       const data = await response.json();

//       expect(response.status).toBe(200);

//       expect(data.data.pagination.page).toBe(1);
//       expect(data.data.pagination.limit).toBe(10);

//       const args =
//         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

//       expect(args.skip).toBe(0);
//       expect(args.take).toBe(10);
//     });
//   });

//   describe('query filters', () => {
//     it('searches by code and title when searchByCodeOnly=false', async () => {
//       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

//       await GET(
//         makeRequest(
//           'http://localhost:3000/api/book-items?search=Clean'
//         )
//       );

//       const args =
//         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

//       expect(args.where.OR).toEqual([
//         {
//           code: {
//             contains: 'Clean',
//           },
//         },
//         {
//           book: {
//             title: {
//               contains: 'Clean',
//             },
//           },
//         },
//       ]);
//     });

//     it('applies author/book/condition/status/acquisitionDate filters and sort order', async () => {
//       const mockBookItems = [
//         {
//           id: 2,
//           bookId: 3,
//           code: 'BK-002-01',
//           condition: 'GOOD',
//           status: 'BORROWED',
//           acquisitionDate: new Date('2024-05-10T00:00:00.000Z'),
//           createdAt: new Date('2024-05-10T00:00:00.000Z'),
//           updatedAt: new Date('2024-05-10T00:00:00.000Z'),
//           isDeleted: false,
//           book: {
//             id: 3,
//             title: 'Refactoring',
//             isbn: '978-0-201-48567-7',
//             coverImageUrl: null,
//             author: {
//               id: 2,
//               fullName: 'Martin Fowler',
//             },
//           },
//         },
//       ];

//       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue(mockBookItems);
//       (prisma.bookItem.count as jest.Mock).mockResolvedValue(1);

//       const request = makeRequest(
//         'http://localhost:3000/api/book-items?authorIds=2&bookIds=3&conditions=GOOD&statuses=BORROWED&acquisitionDateFrom=2024-01-01&acquisitionDateTo=2024-12-31&sortBy=code&sortOrder=asc&limit=5&page=2'
//       );

//       const response = await GET(request as any);
//       const data = await response.json();

//       expect(response.status).toBe(200);
//       expect(data.success).toBe(true);

//       expect(data.data.bookItems[0].code).toBe('BK-002-01');

//       expect(data.data.pagination.page).toBe(2);
//       expect(data.data.pagination.limit).toBe(5);

//       const findManyArgs =
//         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

//       expect(findManyArgs.where.book).toEqual({
//         authorId: {
//           in: [2],
//         },
//       });

//       expect(findManyArgs.where.bookId).toEqual({
//         in: [3],
//       });

//       expect(findManyArgs.where.condition).toEqual({
//         in: ['GOOD'],
//       });

//       expect(findManyArgs.where.status).toEqual({
//         in: ['BORROWED'],
//       });

//       expect(findManyArgs.where.acquisitionDate).toEqual({
//         gte: new Date('2024-01-01'),
//         lte: new Date('2024-12-31'),
//       });

//       expect(findManyArgs.orderBy).toEqual({
//         code: 'asc',
//       });

//       expect(findManyArgs.skip).toBe(5);
//       expect(findManyArgs.take).toBe(5);
//     });

//     it('supports multiple condition and status filters', async () => {
//       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

//       await GET(
//         makeRequest(
//           'http://localhost:3000/api/book-items?conditions=GOOD,NEW&statuses=AVAILABLE,BORROWED'
//         )
//       );

//       const args =
//         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

//       expect(args.where.condition).toEqual({
//         in: ['GOOD', 'NEW'],
//       });

//       expect(args.where.status).toEqual({
//         in: ['AVAILABLE', 'BORROWED'],
//       });
//     });

//     it('supports descending sort order', async () => {
//       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

//       await GET(
//         makeRequest(
//           'http://localhost:3000/api/book-items?sortBy=createdAt&sortOrder=desc'
//         )
//       );

//       const args =
//         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

//       expect(args.orderBy).toEqual({
//         createdAt: 'desc',
//       });
//     });

//     it('always filters soft deleted records', async () => {
//       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

//       await GET(
//         makeRequest('http://localhost:3000/api/book-items')
//       );

//       const args =
//         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

//       expect(args.where.isDeleted).toBe(false);
//     });

//     it('includes related book and author data', async () => {
//       (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
//       (prisma.bookItem.count as jest.Mock).mockResolvedValue(0);

//       await GET(
//         makeRequest('http://localhost:3000/api/book-items')
//       );

//       const args =
//         (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];

//       expect(args.include).toEqual({
//         book: {
//           include: {
//             author: true,
//           },
//         },
//       });
//     });
//   });

//   describe('error handling', () => {
//     it('handles database errors gracefully', async () => {
//       (prisma.bookItem.findMany as jest.Mock).mockRejectedValue(
//         new Error('Database Error')
//       );

//       const response = await GET(
//         makeRequest('http://localhost:3000/api/book-items')
//       );

//       const data = await response.json();

//       expect(response.status).toBe(500);
//       expect(data.success).toBe(false);
//     });
//   });
// });

// describe('POST /api/book-items', () => {
//   beforeEach(() => {
//     jest.clearAllMocks();
//   });

//   describe('success cases', () => {
//     it('creates a new book item successfully', async () => {
//       const requestBody = {
//         bookId: 1,
//         code: ' BK-003-01 ',
//         condition: 'GOOD',
//         status: 'AVAILABLE',
//         acquisitionDate: '2024-01-20',
//       };

//       (prisma.book.findUnique as jest.Mock).mockResolvedValue({
//         id: 1,
//       });

//       (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);

//       (prisma.bookItem.create as jest.Mock).mockResolvedValue({
//         id: 3,
//         bookId: 1,
//         code: 'BK-003-01',
//         condition: 'GOOD',
//         status: 'AVAILABLE',
//         acquisitionDate: new Date('2024-01-20T00:00:00.000Z'),
//         createdAt: new Date('2024-01-20T00:00:00.000Z'),
//         updatedAt: new Date('2024-01-20T00:00:00.000Z'),
//         isDeleted: false,
//       });

//       const response = await POST(makeJsonRequest(requestBody));
//       const data = await response.json();

//       expect(response.status).toBe(201);
//       expect(data.success).toBe(true);

//       expect(data.data.code).toBe('BK-003-01');

//       const createArgs =
//         (prisma.bookItem.create as jest.Mock).mock.calls[0][0];

//       expect(createArgs.data.bookId).toBe(1);
//       expect(createArgs.data.code).toBe('BK-003-01');
//       expect(createArgs.data.condition).toBe('GOOD');
//       expect(createArgs.data.status).toBe('AVAILABLE');
//     });
//   });

//   describe('validation', () => {
//     it('rejects when required fields are missing', async () => {
//       const response = await POST(
//         makeJsonRequest({
//           bookId: 1,
//           status: 'AVAILABLE',
//         })
//       );

//       const data = await response.json();

//       expect(response.status).toBe(400);
//       expect(data.success).toBe(false);
//       expect(data.error).toContain('code');

//       expect(
//         (prisma.bookItem.create as jest.Mock).mock.calls.length
//       ).toBe(0);
//     });

//     it('rejects when bookId is invalid', async () => {
//       const response = await POST(
//         makeJsonRequest({
//           bookId: 'abc',
//           code: 'BK-004-01',
//           condition: 'NEW',
//         })
//       );

//       const data = await response.json();

//       expect(response.status).toBe(400);
//       expect(data.success).toBe(false);
//       expect(data.error).toContain('Invalid bookId');
//     });

//     it('rejects when book does not exist', async () => {
//       (prisma.book.findUnique as jest.Mock).mockResolvedValue(null);

//       const response = await POST(
//         makeJsonRequest({
//           bookId: 999,
//           code: 'BK-999-01',
//           condition: 'NEW',
//         })
//       );

//       const data = await response.json();

//       expect(response.status).toBe(404);
//       expect(data.success).toBe(false);
//     });

//     it('rejects invalid condition', async () => {
//       const response = await POST(
//         makeJsonRequest({
//           bookId: 1,
//           code: 'BK-005-01',
//           condition: 'INVALID_CONDITION',
//         })
//       );

//       const data = await response.json();

//       expect(response.status).toBe(400);
//       expect(data.success).toBe(false);
//     });

//     it('rejects invalid status', async () => {
//       const response = await POST(
//         makeJsonRequest({
//           bookId: 1,
//           code: 'BK-005-01',
//           condition: 'GOOD',
//           status: 'INVALID_STATUS',
//         })
//       );

//       const data = await response.json();

//       expect(response.status).toBe(400);
//       expect(data.success).toBe(false);
//     });

//     it('rejects invalid acquisition date', async () => {
//       const response = await POST(
//         makeJsonRequest({
//           bookId: 1,
//           code: 'BK-005-01',
//           condition: 'GOOD',
//           acquisitionDate: 'invalid-date',
//         })
//       );

//       const data = await response.json();

//       expect(response.status).toBe(400);
//       expect(data.success).toBe(false);
//     });

//     it('trims book item code before saving', async () => {
//       (prisma.book.findUnique as jest.Mock).mockResolvedValue({
//         id: 1,
//       });

//       (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);

//       (prisma.bookItem.create as jest.Mock).mockResolvedValue({
//         id: 10,
//         code: 'BK-TRIM-01',
//       });

//       await POST(
//         makeJsonRequest({
//           bookId: 1,
//           code: '   BK-TRIM-01   ',
//           condition: 'GOOD',
//         })
//       );

//       const createArgs =
//         (prisma.bookItem.create as jest.Mock).mock.calls[0][0];

//       expect(createArgs.data.code).toBe('BK-TRIM-01');
//     });
//   });

//   describe('duplicate checks', () => {
//     it('rejects duplicate book copy code', async () => {
//       (prisma.book.findUnique as jest.Mock).mockResolvedValue({
//         id: 1,
//       });

//       (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue({
//         id: 5,
//       });

//       const response = await POST(
//         makeJsonRequest({
//           bookId: 1,
//           code: 'BK-001-01',
//           condition: 'GOOD',
//         })
//       );

//       const data = await response.json();

//       expect(response.status).toBe(400);
//       expect(data.success).toBe(false);

//       expect(data.error).toContain(
//         'Book copy code already exists'
//       );

//       expect(
//         (prisma.bookItem.create as jest.Mock).mock.calls.length
//       ).toBe(0);
//     });
//   });

//   describe('database errors', () => {
//     it('handles prisma create errors gracefully', async () => {
//       (prisma.book.findUnique as jest.Mock).mockResolvedValue({
//         id: 1,
//       });

//       (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);

//       (prisma.bookItem.create as jest.Mock).mockRejectedValue(
//         new Error('Database Error')
//       );

//       const response = await POST(
//         makeJsonRequest({
//           bookId: 1,
//           code: 'BK-ERROR-01',
//           condition: 'GOOD',
//         })
//       );

//       const data = await response.json();

//       expect(response.status).toBe(500);
//       expect(data.success).toBe(false);
//     });
//   });
// });


/**
 * Unit Test File : book-items_api_test.ts
 * Scope          : src/app/api/book-items/route.ts → GET listBookItems, POST createBookItem
 * Framework      : Jest v29 + ts-jest
 * CheckDB        : Tất cả Prisma calls được mock – không truy cập DB thật.
 * Rollback       : Không cần – mock hoàn toàn.
 *
 * Test Cases (khớp 1:1 với Excel sheet "U2. Kho Sách & Bản sao"):
 * ── GET ──────────────────────────────────────────────────────────────────────
 *   UT_BI_01  → Phân trang cơ bản + searchByCodeOnly=true
 *   UT_BI_02  → Trả mảng rỗng khi không có bản sao
 *   UT_BI_03  → Pagination mặc định page=1, limit=10
 *   UT_BI_04  → Search code + title khi searchByCodeOnly=false
 *   UT_BI_05  → Multi-filter: authorIds, bookIds, conditions, statuses, date, sort
 *   UT_BI_06  → Multi conditions+statuses comma-separated
 *   UT_BI_07  → Sort order descending
 *   UT_BI_08  → Luôn filter soft-deleted (isDeleted=false)
 *   UT_BI_09  → Include related book và author data
 *   UT_BI_10  → Xử lý DB error gracefully → HTTP 500
 * ── POST ─────────────────────────────────────────────────────────────────────
 *   UT_BI_11  → Tạo bản sao thành công, code được trim
 *   UT_BI_12  → Từ chối khi thiếu code (required)
 *   UT_BI_13  → Từ chối khi bookId không hợp lệ
 *   UT_BI_14  → Từ chối khi sách không tồn tại (bookId=999)
 *   UT_BI_15  → Từ chối condition không thuộc enum
 *   UT_BI_16  → Từ chối status không thuộc enum
 *   UT_BI_17  → Từ chối acquisitionDate không hợp lệ
 *   UT_BI_18  → Từ chối khi code bản sao đã tồn tại (duplicate)
 *   UT_BI_19  → Xử lý DB create error gracefully → HTTP 500
 */

import { NextRequest } from 'next/server';

// ─── Mock external dependencies ───────────────────────────────────────────────

jest.mock('@/lib/prisma', () => ({
  prisma: {
    bookItem: {
      findMany:   jest.fn(),
      count:      jest.fn(),
      findUnique: jest.fn(),
      create:     jest.fn(),
    },
    book: {
      findUnique: jest.fn(),
    },
  },
}));

jest.mock('@/middleware/auth.middleware', () => ({
  requireLibrarian: (handler: Function) => handler,
}));

// ─── Import sau mock ──────────────────────────────────────────────────────────

import { GET, POST } from '@/app/api/book-items/route';
import { prisma } from '@/lib/prisma';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeRequest(url: string): NextRequest {
  return new NextRequest(url);
}

function makeJsonRequest(body: object) {
  return {
    json:    async () => body,
    headers: { get: () => null },
  } as any;
}

// ─── Fixture ──────────────────────────────────────────────────────────────────

const mockBookItem = {
  id: 1, bookId: 1, code: 'BK-001-01',
  condition: 'NEW', status: 'AVAILABLE',
  acquisitionDate: new Date('2024-01-15T00:00:00.000Z'),
  createdAt:       new Date('2024-01-15T00:00:00.000Z'),
  updatedAt:       new Date('2024-01-15T00:00:00.000Z'),
  isDeleted: false,
  book: {
    id: 1, title: 'Clean Code', isbn: '978-0-13-468599-1', coverImageUrl: null,
    author: { id: 1, fullName: 'Robert C. Martin' },
  },
};

// ════════════════════════════════════════════════════════════════════════════
// GET /api/book-items – UT_BI_01 đến UT_BI_10
// ════════════════════════════════════════════════════════════════════════════
describe('GET /api/book-items – listBookItems', () => {

  beforeEach(() => { jest.clearAllMocks(); });

  /**
   * UT_BI_01
   * Mục tiêu  : Phân trang cơ bản + searchByCodeOnly=true chỉ filter code
   * Input     : ?search=BK-001&searchByCodeOnly=true&limit=10&page=1
   * Expected  : HTTP 200, bookItems[0].code='BK-001-01', pagination đúng
   * CheckDB   : where = { isDeleted:false, code:{ contains:'BK-001' } }
   *             skip=0, take=10
   */
  it('UT_BI_01 – phân trang cơ bản + searchByCodeOnly=true', async () => {
    (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([mockBookItem]);
    (prisma.bookItem.count  as jest.Mock).mockResolvedValue(1);

    const response = await GET(makeRequest(
      'http://localhost:3000/api/book-items?search=BK-001&searchByCodeOnly=true&limit=10&page=1'
    ));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.bookItems).toHaveLength(1);
    expect(data.data.bookItems[0].code).toBe('BK-001-01');
    expect(data.data.pagination).toEqual({ page: 1, limit: 10, total: 1, totalPages: 1 });

    // CheckDB
    const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
    expect(args.where).toEqual({ isDeleted: false, code: { contains: 'BK-001' } });
    expect(args.skip).toBe(0);
    expect(args.take).toBe(10);
  });

  /**
   * UT_BI_02
   * Mục tiêu  : Trả mảng rỗng khi không có bản sao nào
   * Expected  : HTTP 200, bookItems = [], pagination.total = 0
   */
  it('UT_BI_02 – trả mảng rỗng khi không có bản sao nào', async () => {
    (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

    const response = await GET(makeRequest('http://localhost:3000/api/book-items'));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.bookItems).toEqual([]);
    expect(data.data.pagination.total).toBe(0);
  });

  /**
   * UT_BI_03
   * Mục tiêu  : Pagination mặc định page=1, limit=10 khi không truyền params
   * CheckDB   : skip=0, take=10
   */
  it('UT_BI_03 – pagination mặc định page=1, limit=10', async () => {
    (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

    const response = await GET(makeRequest('http://localhost:3000/api/book-items'));
    const data = await response.json();

    expect(data.data.pagination.page).toBe(1);
    expect(data.data.pagination.limit).toBe(10);

    const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
    expect(args.skip).toBe(0);
    expect(args.take).toBe(10);
  });

  /**
   * UT_BI_04
   * Mục tiêu  : Search code + title khi searchByCodeOnly=false (default)
   * CheckDB   : where.OR = [{ code:{contains} }, { book:{title:{contains}} }]
   */
  it('UT_BI_04 – search code + title khi searchByCodeOnly=false', async () => {
    (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

    await GET(makeRequest('http://localhost:3000/api/book-items?search=Clean'));

    const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
    // Route searches across code, title, isbn, AND author when searchByCodeOnly=false
    expect(args.where.OR).toEqual([
      { code: { contains: 'Clean' } },
      { book: { title: { contains: 'Clean' } } },
      { book: { isbn: { contains: 'Clean' } } },
      { book: { author: { fullName: { contains: 'Clean' } } } },
    ]);
  });

  /**
   * UT_BI_05
   * Mục tiêu  : Multi-filter: authorIds, bookIds, conditions, statuses, date range, sort asc
   * Input     : ?authorIds=2&bookIds=3&conditions=GOOD&statuses=BORROWED&...
   * CheckDB   : Tất cả filter được apply đúng vào where query
   */
  it('UT_BI_05 – multi-filter: authorIds, bookIds, conditions, statuses, date range, sort asc', async () => {
    (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([{ ...mockBookItem, id: 2, bookId: 3, code: 'BK-002-01', condition: 'GOOD', status: 'ON_BORROW' }]);
    (prisma.bookItem.count  as jest.Mock).mockResolvedValue(1);

    const response = await GET(makeRequest(
      'http://localhost:3000/api/book-items?authorIds=2&bookIds=3&conditions=GOOD&statuses=ON_BORROW' +
      '&acquisitionDateFrom=2024-01-01&acquisitionDateTo=2024-12-31&sortBy=code&sortOrder=asc&limit=5&page=2'
    ));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.bookItems[0].code).toBe('BK-002-01');
    expect(data.data.pagination.page).toBe(2);
    expect(data.data.pagination.limit).toBe(5);

    const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
    expect(args.where.book).toEqual({ authorId: { in: [2] } });
    expect(args.where.bookId).toEqual({ in: [3] });
    expect(args.where.condition).toEqual({ in: ['GOOD'] });
    expect(args.where.status).toEqual({ in: ['ON_BORROW'] });
    expect(args.where.acquisitionDate).toEqual({
      gte: new Date('2024-01-01'),
      lte: new Date('2024-12-31'),
    });
    expect(args.orderBy).toEqual({ code: 'asc' });
    expect(args.skip).toBe(5);
    expect(args.take).toBe(5);
  });

  /**
   * UT_BI_06
   * Mục tiêu  : Multi conditions+statuses (comma-separated) parse thành mảng
   * Input     : ?conditions=GOOD,NEW&statuses=AVAILABLE,BORROWED
   * CheckDB   : condition={in:['GOOD','NEW']}, status={in:['AVAILABLE','BORROWED']}
   */
  it('UT_BI_06 – multi conditions và statuses comma-separated', async () => {
    (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

    await GET(makeRequest('http://localhost:3000/api/book-items?conditions=GOOD,NEW&statuses=AVAILABLE,ON_BORROW'));

    const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
    expect(args.where.condition).toEqual({ in: ['GOOD', 'NEW'] });
    expect(args.where.status).toEqual({ in: ['AVAILABLE', 'ON_BORROW'] });
  });

  /**
   * UT_BI_07
   * Mục tiêu  : Sort order descending
   * Input     : ?sortBy=createdAt&sortOrder=desc
   * CheckDB   : orderBy = { createdAt: 'desc' }
   */
  it('UT_BI_07 – sort order descending', async () => {
    (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

    await GET(makeRequest('http://localhost:3000/api/book-items?sortBy=createdAt&sortOrder=desc'));

    const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
    expect(args.orderBy).toEqual({ createdAt: 'desc' });
  });

  /**
   * UT_BI_08
   * Mục tiêu  : Luôn filter soft-deleted (isDeleted=false)
   * CheckDB   : findManyArgs.where.isDeleted = false luôn luôn
   */
  it('UT_BI_08 – luôn filter soft-deleted records (isDeleted=false)', async () => {
    (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

    await GET(makeRequest('http://localhost:3000/api/book-items'));

    const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
    expect(args.where.isDeleted).toBe(false);
  });

  /**
   * UT_BI_09
   * Mục tiêu  : Include related book và author data trong query
   * CheckDB   : Route dùng `select` (nested), không dùng `include`.
   *             → Kiểm tra select.book.select.author tồn tại thay vì include
   */
  it('UT_BI_09 – include related book và author data', async () => {
    (prisma.bookItem.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.bookItem.count  as jest.Mock).mockResolvedValue(0);

    await GET(makeRequest('http://localhost:3000/api/book-items'));

    const args = (prisma.bookItem.findMany as jest.Mock).mock.calls[0][0];
    // Route dùng select thay vì include
    expect(args.select).toBeDefined();
    expect(args.select.book).toBeDefined();
    expect(args.select.book.select.author).toBeDefined();
    expect(args.select.book.select.id).toBe(true);
    expect(args.select.book.select.title).toBe(true);
  });

  /**
   * UT_BI_10
   * Mục tiêu  : Xử lý DB error gracefully → HTTP 500
   * Input     : Mock findMany → throw Error('Database Error')
   * Expected  : HTTP 500, success = false
   */
  it('UT_BI_10 – xử lý DB error gracefully → HTTP 500', async () => {
    (prisma.bookItem.findMany as jest.Mock).mockRejectedValue(new Error('Database Error'));

    const response = await GET(makeRequest('http://localhost:3000/api/book-items'));
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
  });
});

// ════════════════════════════════════════════════════════════════════════════
// POST /api/book-items – UT_BI_11 đến UT_BI_19
// ════════════════════════════════════════════════════════════════════════════
describe('POST /api/book-items – createBookItem', () => {

  beforeEach(() => { jest.clearAllMocks(); });

  /**
   * UT_BI_11
   * Mục tiêu  : Tạo bản sao thành công, code được trim trước khi lưu
   * Input     : { bookId:1, code:' BK-003-01 ', condition:'GOOD', ... }
   * Expected  : HTTP 201, data.code = 'BK-003-01'
   * CheckDB   : create.calls[0][0].data.code = 'BK-003-01' (trimmed)
   */
  it('UT_BI_11 – tạo bản sao thành công, code được trim', async () => {
    (prisma.book.findUnique    as jest.Mock).mockResolvedValue({ id: 1 });
    (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.bookItem.create    as jest.Mock).mockResolvedValue({
      id: 3, bookId: 1, code: 'BK-003-01', condition: 'GOOD', status: 'AVAILABLE',
      acquisitionDate: new Date('2024-01-20T00:00:00.000Z'),
      createdAt: new Date(), updatedAt: new Date(), isDeleted: false,
    });

    const response = await POST(makeJsonRequest({
      bookId: 1, code: ' BK-003-01 ', condition: 'GOOD',
      status: 'AVAILABLE', acquisitionDate: '2024-01-20',
    }));
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.code).toBe('BK-003-01');

    // CheckDB
    const createArgs = (prisma.bookItem.create as jest.Mock).mock.calls[0][0];
    expect(createArgs.data.code).toBe('BK-003-01');    // trimmed
    expect(createArgs.data.bookId).toBe(1);
    expect(createArgs.data.condition).toBe('GOOD');
  });

  /**
   * UT_BI_12
   * Mục tiêu  : Từ chối khi thiếu trường code (required)
   * Input     : { bookId:1, status:'AVAILABLE' } ← thiếu code
   * Expected  : HTTP 400, error chứa 'code'
   * CheckDB   : bookItem.create.calls.length === 0
   */
  it('UT_BI_12 – từ chối khi thiếu trường code (required)', async () => {
    const response = await POST(makeJsonRequest({ bookId: 1, status: 'AVAILABLE' }));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('code');
    expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
  });

  /**
   * UT_BI_13
   * Mục tiêu  : Từ chối khi bookId không hợp lệ (='abc')
   * Input     : { bookId:'abc', code:'BK-004-01', condition:'NEW' }
   * Expected  : HTTP 400, error chứa 'Invalid bookId'
   */
  it('UT_BI_13 – từ chối khi bookId không hợp lệ (="abc")', async () => {
    const response = await POST(makeJsonRequest({ bookId: 'abc', code: 'BK-004-01', condition: 'NEW' }));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Invalid bookId');
  });

  /**
   * UT_BI_14
   * Mục tiêu  : Từ chối khi sách không tồn tại (bookId=999)
   * Input     : { bookId:999, code:'BK-999-01', condition:'NEW' }
   * Expected  : HTTP 404, success = false
   * CheckDB   : book.findUnique → null → NotFoundError
   */
  it('UT_BI_14 – từ chối khi sách không tồn tại (bookId=999)', async () => {
    (prisma.book.findUnique as jest.Mock).mockResolvedValue(null);

    const response = await POST(makeJsonRequest({ bookId: 999, code: 'BK-999-01', condition: 'NEW' }));
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
  });

  /**
   * UT_BI_15
   * Mục tiêu  : Từ chối condition không thuộc enum
   * Input     : { bookId:1, code:'BK-005-01', condition:'INVALID_CONDITION' }
   * Expected  : HTTP 400, success = false
   */
  it('UT_BI_15 – từ chối condition không thuộc enum', async () => {
    (prisma.book.findUnique    as jest.Mock).mockResolvedValue({ id: 1 });
    (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);

    const response = await POST(makeJsonRequest({ bookId: 1, code: 'BK-005-01', condition: 'INVALID_CONDITION' }));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
  });

  /**
   * UT_BI_16
   * Mục tiêu  : Từ chối status không thuộc enum
   * Input     : { bookId:1, code:'BK-005-01', condition:'GOOD', status:'INVALID_STATUS' }
   * Expected  : HTTP 400, success = false
   */
  it('UT_BI_16 – từ chối status không thuộc enum', async () => {
    (prisma.book.findUnique    as jest.Mock).mockResolvedValue({ id: 1 });
    (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);

    const response = await POST(makeJsonRequest({
      bookId: 1, code: 'BK-005-01', condition: 'GOOD', status: 'INVALID_STATUS',
    }));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
  });

  /**
   * UT_BI_17
   * Mục tiêu  : Từ chối acquisitionDate không hợp lệ
   * Input     : { bookId:1, code:'BK-005-01', condition:'GOOD', acquisitionDate:'invalid-date' }
   * Expected  : HTTP 400, success = false
   */
  it('UT_BI_17 – từ chối acquisitionDate không hợp lệ', async () => {
    (prisma.book.findUnique    as jest.Mock).mockResolvedValue({ id: 1 });
    (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);

    const response = await POST(makeJsonRequest({
      bookId: 1, code: 'BK-005-01', condition: 'GOOD', acquisitionDate: 'invalid-date',
    }));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
  });

  /**
   * UT_BI_18
   * Mục tiêu  : Từ chối khi code bản sao đã tồn tại (duplicate)
   * Input     : { bookId:1, code:'BK-001-01', condition:'GOOD' }
   * Expected  : HTTP 400, error chứa 'Book copy code already exists'
   * CheckDB   : bookItem.findUnique → {id:5} → DuplicateError
   *             bookItem.create.calls.length === 0
   */
  it('UT_BI_18 – từ chối khi code bản sao đã tồn tại (duplicate)', async () => {
    (prisma.book.findUnique    as jest.Mock).mockResolvedValue({ id: 1 });
    (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue({ id: 5 }); // đã tồn tại

    const response = await POST(makeJsonRequest({ bookId: 1, code: 'BK-001-01', condition: 'GOOD' }));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Book copy code already exists');
    expect((prisma.bookItem.create as jest.Mock).mock.calls.length).toBe(0);
  });

  /**
   * UT_BI_19
   * Mục tiêu  : Xử lý DB create error gracefully → HTTP 500
   * Input     : Mock prisma.bookItem.create → throw Error('Database Error')
   * Expected  : HTTP 500, success = false
   */
  it('UT_BI_19 – xử lý DB create error gracefully → HTTP 500', async () => {
    (prisma.book.findUnique    as jest.Mock).mockResolvedValue({ id: 1 });
    (prisma.bookItem.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.bookItem.create    as jest.Mock).mockRejectedValue(new Error('Database Error'));

    const response = await POST(makeJsonRequest({ bookId: 1, code: 'BK-ERROR-01', condition: 'GOOD' }));
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
  });
});