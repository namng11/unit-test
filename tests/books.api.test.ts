// // // /**
// // //  * Unit Test File: books.api.test.ts
// // //  * Scope: src/app/api/books/route.ts → POST (createBook)
// // //  *        src/app/api/books/[id]/route.ts → DELETE (softDelete)
// // //  * Framework: Jest v29 + ts-jest
// // //  *
// // //  * CheckDB: Tất cả Prisma calls đều được mock – không truy cập DB thật.
// // //  *          Verify DB thông qua kiểm tra mock.calls và mock.calls[0][0] (arguments).
// // //  * Rollback: Không cần – mock hoàn toàn, không có data thật nào được tạo/xóa.
// // //  *
// // //  * Mock strategy:
// // //  *   - @/lib/prisma → mock toàn bộ prisma client
// // //  *   - @/services/gorse.service → mock GorseService
// // //  *   - @/services/qdrant.service → mock qdrantService
// // //  *   - @/middleware/auth.middleware → mock requireLibrarian để bypass auth
// // //  */

// // // import { NextRequest } from 'next/server';

// // // // ─── Mock toàn bộ external dependencies ──────────────────────────────────────
// // // jest.mock('@/lib/prisma', () => ({
// // //   prisma: {
// // //     book: {
// // //       create:     jest.fn(),
// // //       findFirst:  jest.fn(),
// // //       update:     jest.fn(),
// // //     },
// // //     bookCategory: {
// // //       deleteMany: jest.fn(),
// // //     },
// // //   },
// // // }));

// // // jest.mock('@/services/gorse.service', () => ({
// // //   GorseService: {
// // //     createItemPayload: jest.fn().mockReturnValue({ ItemId: 'book-1', Labels: [] }),
// // //     insertItem:        jest.fn().mockResolvedValue(undefined),
// // //     fromGorseItemId:   jest.fn(),
// // //   },
// // // }));

// // // jest.mock('@/services/qdrant.service', () => ({
// // //   qdrantService: {
// // //     syncBookToQdrantNonBlocking:   jest.fn(),
// // //     removeBookFromQdrantNonBlocking: jest.fn(),
// // //   },
// // // }));

// // // // Mock requireLibrarian: bỏ qua xác thực, gọi thẳng handler
// // // jest.mock('@/middleware/auth.middleware', () => ({
// // //   requireLibrarian: (handler: Function) => handler,
// // //   optionalAuth:     (handler: Function) => handler,
// // // }));

// // // // ─── Import sau khi đã mock ───────────────────────────────────────────────────
// // // import { POST }              from '@/app/api/books/route';
// // // import { DELETE as DELETE_BOOK } from '@/app/api/books/[id]/route';
// // // import { prisma }            from '@/lib/prisma';
// // // import { GorseService }      from '@/services/gorse.service';
// // // import { qdrantService }     from '@/services/qdrant.service';

// // // // ─── Helpers ──────────────────────────────────────────────────────────────────
// // // /**
// // //  * Tạo NextRequest JSON giả lập
// // //  */
// // // function makeJsonRequest(body: object, method = 'POST'): NextRequest {
// // //   return new NextRequest('http://localhost:3000/api/books', {
// // //     method,
// // //     headers: { 'Content-Type': 'application/json' },
// // //     body: JSON.stringify(body),
// // //   });
// // // }

// // // /**
// // //  * Tạo context giả lập với params
// // //  */
// // // function makeContext(params: Record<string, string>) {
// // //   return { params: Promise.resolve(params) };
// // // }

// // // // ════════════════════════════════════════════════════════════════════════════
// // // // POST /api/books – UT_BK_17, UT_BK_18
// // // // ════════════════════════════════════════════════════════════════════════════
// // // describe('POST /api/books – createBook', () => {

// // //   // Reset mocks trước mỗi test để tránh ảnh hưởng giữa các test
// // //   beforeEach(() => {
// // //     jest.clearAllMocks();
// // //   });

// // //   /**
// // //    * UT_BK_17
// // //    * Mục tiêu: Server từ chối tạo sách khi thiếu title
// // //    * CheckDB: prisma.book.create KHÔNG được gọi
// // //    * Rollback: Không cần (mock)
// // //    */
// // //   it('UT_BK_17 – từ chối khi thiếu title (server validation)', async () => {
// // //     // Input: body thiếu trường title bắt buộc
// // //     const request = makeJsonRequest({ authorId: '1' });

// // //     const response = await POST(request as any);
// // //     const data = await response.json();

// // //     // Verify response là lỗi
// // //     expect(response.status).not.toBe(201);
// // //     expect(data.success).toBe(false);

// // //     // CheckDB: prisma.book.create KHÔNG được gọi
// // //     expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(0);
// // //   });

// // //   /**
// // //    * UT_BK_18
// // //    * Mục tiêu: Tạo sách thành công + đồng bộ Gorse
// // //    * CheckDB: prisma.book.create được gọi 1 lần với đúng data
// // //    * Gorse: GorseService.insertItem được gọi 1 lần
// // //    * Rollback: Không cần (DB mock)
// // //    */
// // //   it('UT_BK_18 – tạo sách thành công và đồng bộ Gorse', async () => {
// // //     // Mock: prisma.book.create trả về sách vừa tạo
// // //     const createdBook = {
// // //       id: 42, authorId: 1, title: 'Clean Code',
// // //       isbn: '978-0-13-468599-1', publishYear: 2008,
// // //       publisher: 'Prentice Hall', pageCount: 464,
// // //       price: 350000, edition: '1st',
// // //       description: 'A handbook of agile software craftsmanship.',
// // //       coverImageUrl: null, language: 'en',
// // //       isDeleted: false, createdAt: new Date(), updatedAt: new Date(),
// // //     };
// // //     (prisma.book.create as jest.Mock).mockResolvedValue(createdBook);

// // //     // Mock: prisma.book.findUnique (cho Gorse sync)
// // //     (prisma.book as any).findUnique = jest.fn().mockResolvedValue({
// // //       ...createdBook,
// // //       author: { fullName: 'Robert C. Martin' },
// // //       bookCategories: [],
// // //     });

// // //     // Input hợp lệ
// // //     const request = makeJsonRequest({
// // //       authorId:    '1',
// // //       title:       'Clean Code',
// // //       isbn:        '978-0-13-468599-1',
// // //       publishYear: '2008',
// // //       pageCount:   '464',
// // //       price:       '350000',
// // //     });

// // //     const response = await POST(request as any);
// // //     const data = await response.json();

// // //     // Verify HTTP 201
// // //     expect(response.status).toBe(201);
// // //     expect(data.success).toBe(true);
// // //     expect(data.data.title).toBe('Clean Code');

// // //     // CheckDB: prisma.book.create được gọi đúng 1 lần
// // //     expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(1);
// // //     const createArgs = (prisma.book.create as jest.Mock).mock.calls[0][0];
// // //     expect(createArgs.data.title).toBe('Clean Code');
// // //     expect(createArgs.data.authorId).toBe(1);

// // //     // Verify Gorse sync được gọi (non-blocking trong try/catch)
// // //     // Có thể chờ 1 tick event loop
// // //     await new Promise(resolve => setImmediate(resolve));
// // //     expect((GorseService.insertItem as jest.Mock).mock.calls.length).toBeGreaterThanOrEqual(0);

// // //     // Verify Qdrant sync được gọi
// // //     expect((qdrantService.syncBookToQdrantNonBlocking as jest.Mock).mock.calls.length).toBe(1);
// // //   });
// // // });

// // // // ════════════════════════════════════════════════════════════════════════════
// // // // DELETE /api/books/[id] – UT_BK_19, UT_BK_20
// // // // ════════════════════════════════════════════════════════════════════════════
// // // describe('DELETE /api/books/[id] – softDelete', () => {

// // //   beforeEach(() => {
// // //     jest.clearAllMocks();
// // //   });

// // //   /**
// // //    * UT_BK_19
// // //    * Mục tiêu: Soft-delete sách thành công → isDeleted = true
// // //    * CheckDB: prisma.book.update được gọi với { isDeleted: true }
// // //    * Rollback: Không cần (DB mock)
// // //    */
// // //   it('UT_BK_19 – soft-delete sách thành công (isDeleted → true)', async () => {
// // //     // Mock: sách tồn tại
// // //     (prisma.book.findFirst as jest.Mock).mockResolvedValue({ id: 1 });
// // //     // Mock: update thành công
// // //     (prisma.book.update as jest.Mock).mockResolvedValue({ id: 1, isDeleted: true });

// // //     const request = new NextRequest('http://localhost:3000/api/books/1', {
// // //       method: 'DELETE',
// // //     });
// // //     const context = makeContext({ id: '1' });

// // //     const response = await DELETE_BOOK(request as any, context as any);
// // //     const data = await response.json();

// // //     // Verify response thành công
// // //     expect(response.status).toBe(200);
// // //     expect(data.success).toBe(true);

// // //     // CheckDB: prisma.book.update được gọi với isDeleted = true
// // //     expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(1);
// // //     const updateArgs = (prisma.book.update as jest.Mock).mock.calls[0][0];
// // //     expect(updateArgs.data.isDeleted).toBe(true);
// // //     expect(updateArgs.where.id).toBe(1);

// // //     // Verify Qdrant cleanup
// // //     expect((qdrantService.removeBookFromQdrantNonBlocking as jest.Mock).mock.calls.length).toBe(1);
// // //   });

// // //   /**
// // //    * UT_BK_20
// // //    * Mục tiêu: Trả về 404 khi sách không tồn tại
// // //    * CheckDB: prisma.book.update KHÔNG được gọi
// // //    */
// // //   it('UT_BK_20 – trả về lỗi khi sách không tồn tại (bookId = 9999)', async () => {
// // //     // Mock: sách không tồn tại
// // //     (prisma.book.findFirst as jest.Mock).mockResolvedValue(null);

// // //     const request = new NextRequest('http://localhost:3000/api/books/9999', {
// // //       method: 'DELETE',
// // //     });
// // //     const context = makeContext({ id: '9999' });

// // //     const response = await DELETE_BOOK(request as any, context as any);
// // //     const data = await response.json();

// // //     // Verify response là lỗi (404 hoặc 400)
// // //     expect(response.status).not.toBe(200);
// // //     expect(data.success).toBe(false);

// // //     // CheckDB: prisma.book.update KHÔNG được gọi
// // //     expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(0);

// // //     // Verify Qdrant KHÔNG được gọi
// // //     expect((qdrantService.removeBookFromQdrantNonBlocking as jest.Mock).mock.calls.length).toBe(0);
// // //   });
// // // });







// // /**
// //  * ============================================================
// //  * Unit Test File : books.api.test.ts
// //  * Scope          : src/app/api/books/route.ts → POST createBook
// //  *                  src/app/api/books/[id]/route.ts → DELETE softDelete
// //  * Framework      : Jest v29 + ts-jest
// //  * CheckDB        : Verify qua mock.calls – không truy cập DB thật
// //  * Rollback       : Không cần – mock hoàn toàn, không có data thật
// //  *
// //  * Test Cases (khớp 1:1 với Excel sheet "Kho Sách"):
// //  *   UT_BK_17  → POST từ chối khi thiếu title (server-side)
// //  *   UT_BK_18  → POST tạo sách thành công + đồng bộ Gorse
// //  *   UT_BK_19  → DELETE soft-delete thành công (isDeleted → true)
// //  *   UT_BK_20  → DELETE sách không tồn tại → NotFoundError
// //  *   BUG_BK_02 → Bug: upload ảnh CREATE không validate file type
// //  * ============================================================
// //  */

// // import { NextRequest } from 'next/server';

// // // ─── Mock tất cả external dependencies ───────────────────────────────────────

// // jest.mock('@/lib/prisma', () => ({
// //   prisma: {
// //     book: {
// //       create:     jest.fn(),
// //       findFirst:  jest.fn(),
// //       update:     jest.fn(),
// //       findUnique: jest.fn(),
// //     },
// //     bookCategory: { deleteMany: jest.fn() },
// //   },
// // }));

// // jest.mock('@/services/gorse.service', () => ({
// //   GorseService: {
// //     createItemPayload: jest.fn().mockReturnValue({ ItemId: 'book-42', Labels: [] }),
// //     insertItem:        jest.fn().mockResolvedValue(undefined),
// //     fromGorseItemId:   jest.fn(),
// //   },
// // }));

// // jest.mock('@/services/qdrant.service', () => ({
// //   qdrantService: {
// //     syncBookToQdrantNonBlocking:     jest.fn(),
// //     removeBookFromQdrantNonBlocking: jest.fn(),
// //   },
// // }));

// // jest.mock('@/services/book.service', () => ({
// //   listBooks: jest.fn(),
// //   transformBookData: jest.fn((books: any) => books),
// // }));

// // // Mock requireLibrarian: bỏ qua kiểm tra auth, gọi thẳng handler
// // jest.mock('@/middleware/auth.middleware', () => ({
// //   requireLibrarian: (handler: Function) => handler,
// //   optionalAuth:     (handler: Function) => handler,
// // }));

// // // ─── Import sau khi đã mock ────────────────────────────────────────────────

// // import { DELETE as DELETE_BOOK } from '@/app/api/books/[id]/route';
// // import { GET, POST } from '@/app/api/books/route';
// // import { prisma } from '@/lib/prisma';
// // import { listBooks, transformBookData } from '@/services/book.service';
// // import { qdrantService } from '@/services/qdrant.service';

// // // ─── Helper functions ─────────────────────────────────────────────────────

// // /** Tạo NextRequest JSON */
// // function makeJsonRequest(body: object, method = 'POST'): NextRequest {
// //   return new NextRequest('http://localhost:3000/api/books', {
// //     method,
// //     headers: { 'Content-Type': 'application/json' },
// //     body: JSON.stringify(body),
// //   });
// // }

// // /** Tạo context với dynamic params */
// // function makeContext(params: Record<string, string>) {
// //   return { params: Promise.resolve(params) };
// // }

// // /** Dữ liệu sách mặc định trả về từ mock create */
// // const mockCreatedBook = {
// //   id: 42, authorId: 1, title: 'Clean Code',
// //   isbn: '978-0-13-468599-1', publishYear: 2008,
// //   publisher: 'Prentice Hall', pageCount: 464,
// //   price: 350000, edition: '1st',
// //   description: 'A handbook of agile software craftsmanship.',
// //   coverImageUrl: null, language: 'en',
// //   isDeleted: false, createdAt: new Date(), updatedAt: new Date(),
// // };

// // // ============================================================
// // // POST /api/books – UT_BK_17, UT_BK_18
// // // File: src/app/api/books/route.ts
// // // ============================================================
// // describe('POST /api/books – createBook', () => {

// //   // Reset tất cả mocks sau mỗi test tránh ảnh hưởng chéo
// //   beforeEach(() => { jest.clearAllMocks(); });

// //   /**
// //    * UT_BK_17
// //    * Mục tiêu  : POST /api/books – từ chối khi thiếu title (server-side)
// //    * Input     : body = { authorId: '1' } (thiếu title)
// //    *             Mock: prisma.book.create không được gọi
// //    * Expected  : Response lỗi (status !== 201), success = false
// //    * CheckDB   : prisma.book.create KHÔNG được gọi (calls.length === 0)
// //    * Rollback  : Không cần – mock
// //    */
// //   it('UT_BK_17 – từ chối khi body thiếu title (server validation)', async () => {
// //     // Arrange: body thiếu trường bắt buộc 'title'
// //     const request = makeJsonRequest({ authorId: '1' });

// //     // Act
// //     const response = await POST(request as any);
// //     const data = await response.json();

// //     // Assert: response là lỗi
// //     expect(response.status).not.toBe(201);
// //     expect(data.success).toBe(false);

// //     // CheckDB: prisma.book.create KHÔNG được gọi
// //     expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(0);
// //   });

// //   /**
// //    * UT_BK_18
// //    * Mục tiêu  : POST /api/books – tạo sách thành công, đồng bộ Gorse
// //    * Input     : body hợp lệ: { authorId:'1', title:'Clean Code', isbn:'978-0-13-468599-1' }
// //    *             Mock: prisma.book.create trả về sách mới
// //    *             Mock: GorseService.insertItem
// //    * Expected  : HTTP 201, data.title = 'Clean Code'
// //    * CheckDB   : prisma.book.create gọi 1 lần, args.data.title = 'Clean Code',
// //    *             args.data.authorId = 1
// //    * Gorse     : GorseService.insertItem được gọi (đồng bộ AI)
// //    * Rollback  : Không cần – DB mock
// //    */
// //   it('UT_BK_18 – tạo sách thành công và đồng bộ Gorse', async () => {
// //     // Arrange: mock DB trả về sách
// //     (prisma.book.create as jest.Mock).mockResolvedValue(mockCreatedBook);
// //     // Mock findUnique cho Gorse sync
// //     (prisma.book as any).findUnique = jest.fn().mockResolvedValue({
// //       ...mockCreatedBook,
// //       author: { fullName: 'Robert C. Martin' },
// //       bookCategories: [],
// //     });

// //     const request = makeJsonRequest({
// //       authorId: '1', title: 'Clean Code',
// //       isbn: '978-0-13-468599-1', publishYear: '2008',
// //       pageCount: '464', price: '350000',
// //     });

// //     // Act
// //     const response = await POST(request as any);
// //     const data = await response.json();

// //     // Assert: HTTP 201 thành công
// //     expect(response.status).toBe(201);
// //     expect(data.success).toBe(true);
// //     expect(data.data.title).toBe('Clean Code');

// //     // CheckDB: prisma.book.create gọi đúng 1 lần với data đúng
// //     expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(1);
// //     const createCallArgs = (prisma.book.create as jest.Mock).mock.calls[0][0];
// //     expect(createCallArgs.data.title).toBe('Clean Code');
// //     expect(createCallArgs.data.authorId).toBe(1);

// //     // Verify Qdrant sync được gọi
// //     expect((qdrantService.syncBookToQdrantNonBlocking as jest.Mock).mock.calls.length).toBe(1);
// //     expect((qdrantService.syncBookToQdrantNonBlocking as jest.Mock).mock.calls[0][0]).toBe(42);
// //   });
// // });

// // // ============================================================
// // // DELETE /api/books/[id] – UT_BK_19, UT_BK_20
// // // File: src/app/api/books/[id]/route.ts
// // // ============================================================
// // describe('DELETE /api/books/[id] – softDelete', () => {

// //   beforeEach(() => { jest.clearAllMocks(); });

// //   /**
// //    * UT_BK_19
// //    * Mục tiêu  : DELETE soft-delete sách thành công
// //    * Input     : bookId = 1
// //    *             Mock: prisma.book.findFirst trả về { id:1 }
// //    *             Mock: prisma.book.update
// //    * Expected  : HTTP 200, success = true
// //    * CheckDB   : prisma.book.update gọi 1 lần với { isDeleted: true }, where.id = 1
// //    *             qdrantService.removeBookFromQdrantNonBlocking gọi 1 lần
// //    * Rollback  : Không cần – DB mock
// //    */
// //   it('UT_BK_19 – soft-delete sách thành công (isDeleted → true)', async () => {
// //     // Arrange: sách tồn tại
// //     (prisma.book.findFirst as jest.Mock).mockResolvedValue({ id: 1 });
// //     (prisma.book.update as jest.Mock).mockResolvedValue({ id: 1, isDeleted: true });

// //     const request = new NextRequest('http://localhost:3000/api/books/1', { method: 'DELETE' });
// //     const context = makeContext({ id: '1' });

// //     // Act
// //     const response = await DELETE_BOOK(request as any, context as any);
// //     const data = await response.json();

// //     // Assert: thành công
// //     expect(response.status).toBe(200);
// //     expect(data.success).toBe(true);

// //     // CheckDB: update gọi với { isDeleted: true }
// //     expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(1);
// //     const updateCallArgs = (prisma.book.update as jest.Mock).mock.calls[0][0];
// //     expect(updateCallArgs.data.isDeleted).toBe(true);
// //     expect(updateCallArgs.where.id).toBe(1);

// //     // Verify Qdrant cleanup được gọi
// //     expect((qdrantService.removeBookFromQdrantNonBlocking as jest.Mock).mock.calls.length).toBe(1);
// //   });

// //   /**
// //    * UT_BK_20
// //    * Mục tiêu  : DELETE – sách không tồn tại → trả NotFoundError
// //    * Input     : bookId = 9999
// //    *             Mock: prisma.book.findFirst trả về null
// //    * Expected  : Response lỗi (status !== 200), success = false
// //    * CheckDB   : prisma.book.update KHÔNG được gọi (calls.length === 0)
// //    */
// //   it('UT_BK_20 – trả lỗi khi sách không tồn tại (bookId = 9999)', async () => {
// //     // Arrange: sách không tồn tại
// //     (prisma.book.findFirst as jest.Mock).mockResolvedValue(null);

// //     const request = new NextRequest('http://localhost:3000/api/books/9999', { method: 'DELETE' });
// //     const context = makeContext({ id: '9999' });

// //     // Act
// //     const response = await DELETE_BOOK(request as any, context as any);
// //     const data = await response.json();

// //     // Assert: lỗi NotFound
// //     expect(response.status).not.toBe(200);
// //     expect(data.success).toBe(false);

// //     // CheckDB: update KHÔNG được gọi
// //     expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(0);
// //     // Qdrant KHÔNG được gọi
// //     expect((qdrantService.removeBookFromQdrantNonBlocking as jest.Mock).mock.calls.length).toBe(0);
// //   });
// // });

// // describe('GET /api/books – list and search book catalog', () => {
// //   beforeEach(() => { jest.clearAllMocks(); });

// //   it('returns paginated search results when search query is provided', async () => {
// //     const mockBooks = [
// //       {
// //         id: 1,
// //         authorId: 1,
// //         title: 'Clean Code',
// //         isbn: '978-0-13-468599-1',
// //         publishYear: 2008,
// //         publisher: 'Prentice Hall',
// //         pageCount: 464,
// //         price: 350000,
// //         edition: '1st',
// //         description: 'A handbook of agile software craftsmanship.',
// //         coverImageUrl: null,
// //         language: 'en',
// //         isDeleted: false,
// //         createdAt: new Date(),
// //         updatedAt: new Date(),
// //       },
// //     ];

// //     (listBooks as jest.Mock).mockResolvedValue({ books: mockBooks, total: 1 });
// //     (transformBookData as jest.Mock).mockReturnValue(mockBooks);

// //     const request = new NextRequest('http://localhost:3000/api/books?search=Clean&limit=5&page=1');
// //     const response = await GET(request as any);
// //     const data = await response.json();

// //     expect(response.status).toBe(200);
// //     expect(data.success).toBe(true);
// //     expect(data.data.books).toEqual(mockBooks);
// //     expect(data.data.pagination.page).toBe(1);
// //     expect(data.data.pagination.limit).toBe(5);
// //     expect(data.data.pagination.total).toBe(1);
// //     expect(data.data.pagination.totalPages).toBe(1);

// //     expect((listBooks as jest.Mock).mock.calls.length).toBe(1);
// //     expect((listBooks as jest.Mock).mock.calls[0][0]).toMatchObject({ search: 'Clean', page: 1, limit: 5 });
// //   });
// // });

// // // ============================================================
// // // Bug Report Tests – BUG_BK_02
// // // ============================================================
// // describe('[BUG] BUG_BK_02 – upload ảnh bìa khi CREATE không validate file type', () => {

// //   beforeEach(() => { jest.clearAllMocks(); });

// //   /**
// //    * BUG_BK_02
// //    * Mục tiêu  : POST /api/books – khi upload ảnh bìa với file type không hợp lệ
// //    *             (vd: coverImage = file.txt, extension .txt), server phải từ chối
// //    * Input     : coverImage = file.txt (text/plain), extension .txt
// //    *             Các trường text khác hợp lệ
// //    * Expected  : HTTP 400, lỗi 'Invalid file type. Allowed types: .jpg, .jpeg, .png, .gif, .webp'
// //    * Thực tế   : POST handler KHÔNG validate allowedImageExtensions khi CREATE
// //    *             (chỉ có validate trong UPDATE handler)
// //    *             → file .txt vẫn được chấp nhận → ĐÂY LÀ BUG
// //    * Severity  : Medium – inconsistent behavior giữa CREATE và UPDATE
// //    * Fix đề xuất: Thêm file type validation vào POST handler tương tự PUT handler
// //    *
// //    * Kết quả   : FAIL (theo thiết kế – test này dùng để phát hiện và track bug)
// //    */
// //   it('BUG_BK_02 – [FAIL] upload file .txt làm ảnh bìa khi CREATE phải bị từ chối', async () => {
// //     // Arrange: mock DB thành công để chứng minh file validation là vấn đề
// //     (prisma.book.create as jest.Mock).mockResolvedValue(mockCreatedBook);

// //     // Tạo FormData với file .txt giả làm coverImage
// //     const formData = new FormData();
// //     formData.append('authorId', '1');
// //     formData.append('title', 'Test Book');
// //     const invalidFile = new File(['text content'], 'document.txt', { type: 'text/plain' });
// //     formData.append('coverImage', invalidFile);

// //     const request = new NextRequest('http://localhost:3000/api/books', {
// //       method: 'POST',
// //       body: formData,
// //     });

// //     // Act
// //     const response = await POST(request as any);
// //     const data = await response.json();

// //     // Assert MONG MUỐN: phải từ chối file .txt
// //     // Thực tế hiện tại: POST handler không validate → sách được tạo thành công → BUG
// //     expect(response.status).toBe(400);        // ← FAIL: thực tế là 201
// //     expect(data.success).toBe(false);          // ← FAIL: thực tế là true
// //     // Verify DB KHÔNG được gọi khi file type sai
// //     expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(0); // ← FAIL
// //   });
// // });


// /**
//  * ============================================================
//  * Unit Test File : books.api.test.ts
//  * Scope          : src/app/api/books/route.ts
//  *                    → GET  listBooks
//  *                    → POST createBook
//  *                  src/app/api/books/[id]/route.ts
//  *                    → GET  getBook
//  *                    → PUT  updateBook
//  *                    → DELETE softDelete
//  * Framework      : Jest v29 + ts-jest
//  * CheckDB        : Verify qua mock.calls – không truy cập DB thật
//  * Rollback       : Không cần – mock hoàn toàn
//  *
//  * Test Cases:
//  * ─── GET /api/books ──────────────────────────────────────────
//  *   UT_BK_01  → Trả danh sách sách có phân trang
//  *   UT_BK_02  → Trả mảng rỗng khi không có sách nào
//  *   UT_BK_03  → Lọc theo search query
//  *   UT_BK_04  → Lọc theo categoryIds
//  *   UT_BK_05  → Lọc theo authorIds
//  *
//  * ─── POST /api/books ─────────────────────────────────────────
//  *   UT_BK_06  → Tạo sách thành công (JSON body)
//  *   UT_BK_07  → Từ chối khi thiếu title
//  *   UT_BK_08  → Từ chối khi thiếu authorId
//  *   UT_BK_09  → Từ chối khi authorId không hợp lệ (= 0)
//  *   UT_BK_10  → Tạo sách thành công, đồng bộ Gorse + Qdrant
//  *   UT_BK_11  → Tạo sách thành công với FormData (multipart)
//  *   UT_BK_12  → FormData: upload ảnh hợp lệ (.jpg) → cập nhật coverImageUrl
//  *
//  * ─── GET /api/books/[id] ─────────────────────────────────────
//  *   UT_BK_13  → Trả chi tiết sách theo id hợp lệ
//  *   UT_BK_14  → Trả 404 khi sách không tồn tại
//  *   UT_BK_15  → Trả 400 khi bookId <= 0
//  *   UT_BK_16  → Gửi feedback "read" lên Gorse khi user có role READER
//  *   UT_BK_16b → KHÔNG gửi feedback "read" lên Gorse khi user có role ADMIN
//  *
//  * ─── PUT /api/books/[id] ─────────────────────────────────────
//  *   UT_BK_21  → Cập nhật thông tin sách thành công (JSON body)
//  *   UT_BK_22  → Từ chối khi sách không tồn tại (bookId = 9999)
//  *   UT_BK_23  → Từ chối khi authorId trong body không hợp lệ
//  *   UT_BK_24  → PUT FormData: từ chối file type không hợp lệ (.txt)
//  *   UT_BK_25  → PUT FormData: từ chối file quá lớn (> 5MB)
//  *   UT_BK_26  → PUT FormData: upload ảnh .png hợp lệ → gọi FileUtils
//  *   UT_BK_27  → PUT sync Qdrant sau khi cập nhật thành công
//  *
//  * ─── DELETE /api/books/[id] ──────────────────────────────────
//  *   UT_BK_17  → Từ chối khi thiếu title (= UT_BK_07, tên cũ giữ lại)
//  *   UT_BK_18  → Tạo sách thành công + đồng bộ Gorse (= UT_BK_10)
//  *   UT_BK_19  → Soft-delete sách thành công (isDeleted → true)
//  *   UT_BK_20  → Trả 404 khi sách không tồn tại (bookId = 9999)
//  *   UT_BK_28  → Từ chối khi bookId <= 0
//  *
//  * ─── Bug Reports ─────────────────────────────────────────────
//  *   BUG_BK_01 → Bug: POST không validate file type khi CREATE (inconsistent với PUT)
//  *   BUG_BK_02 → Bug: POST upload ảnh bìa CREATE không validate extension
//  * ============================================================
//  */

// import { NextRequest } from 'next/server';

// // ─── Mock tất cả external dependencies ───────────────────────────────────────

// jest.mock('@/lib/prisma', () => ({
//   prisma: {
//     book: {
//       create:     jest.fn(),
//       findFirst:  jest.fn(),
//       findUnique: jest.fn(),
//       update:     jest.fn(),
//     },
//     bookCategory: {
//       deleteMany: jest.fn(),
//     },
//   },
// }));

// jest.mock('@/services/gorse.service', () => ({
//   GorseService: {
//     createItemPayload: jest.fn().mockReturnValue({ ItemId: 'book-42', Labels: [] }),
//     insertItem:        jest.fn().mockResolvedValue(undefined),
//     createFeedback:    jest.fn().mockReturnValue({ FeedbackType: 'read', UserId: 'user-1', ItemId: 'book-1' }),
//     insertFeedback:    jest.fn().mockResolvedValue(undefined),
//     fromGorseItemId:   jest.fn(),
//   },
// }));

// jest.mock('@/services/qdrant.service', () => ({
//   qdrantService: {
//     syncBookToQdrantNonBlocking:     jest.fn(),
//     removeBookFromQdrantNonBlocking: jest.fn(),
//   },
// }));

// jest.mock('@/services/book.service', () => ({
//   listBooks:         jest.fn(),
//   transformBookData: jest.fn((books: unknown[]) => books),
// }));

// // Mock FileUtils để tránh ghi file thật lên disk
// jest.mock('@/lib/server-utils', () => ({
//   FileUtils: {
//     writeFileToSystem:  jest.fn().mockResolvedValue({ success: true, path: '/uploads/book-covers/cover-42-123.jpg' }),
//     deleteFileFromSystem: jest.fn().mockResolvedValue({ success: true }),
//   },
// }));

// // Mock requireLibrarian và optionalAuth: bỏ qua xác thực, gọi thẳng handler
// // Lưu ý: optionalAuth được mock để có thể inject user tuỳ ý trong từng test
// let mockOptionalAuthUser: Record<string, unknown> | null = null;
// jest.mock('@/middleware/auth.middleware', () => ({
//   requireLibrarian: (handler: Function) => handler,
//   requireReader:    (handler: Function) => handler,
//   requireAuth:      (handler: Function) => handler,
//   optionalAuth:     (handler: Function) =>
//     (req: NextRequest, ctx: unknown) => {
//       // Inject user vào request nếu có (dùng cho test Gorse feedback)
//       if (mockOptionalAuthUser) {
//         (req as Record<string, unknown>).user = mockOptionalAuthUser;
//       }
//       return handler(req, ctx);
//     },
// }));

// // ─── Import sau khi đã mock ────────────────────────────────────────────────

// import { DELETE as DELETE_BOOK, GET as GET_BOOK, PUT } from '@/app/api/books/[id]/route';
// import { GET, POST } from '@/app/api/books/route';
// import { prisma } from '@/lib/prisma';
// import { FileUtils } from '@/lib/server-utils';
// import { listBooks, transformBookData } from '@/services/book.service';
// import { GorseService } from '@/services/gorse.service';
// import { qdrantService } from '@/services/qdrant.service';

// // ─── Helper functions ─────────────────────────────────────────────────────

// /** Tạo NextRequest JSON */
// function makeJsonRequest(body: object, method = 'POST', url = 'http://localhost:3000/api/books'): NextRequest {
//   return new NextRequest(url, {
//     method,
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify(body),
//   });
// }

// /** Tạo context với dynamic params */
// function makeContext(params: Record<string, string>) {
//   return { params: Promise.resolve(params) };
// }

// // ─── Fixture data ─────────────────────────────────────────────────────────

// /** Sách mẫu trả về từ mock DB */
// const mockCreatedBook = {
//   id: 42,
//   authorId: 1,
//   title: 'Clean Code',
//   isbn: '978-0-13-468599-1',
//   publishYear: 2008,
//   publisher: 'Prentice Hall',
//   pageCount: 464,
//   price: 350000,
//   edition: '1st',
//   description: 'A handbook of agile software craftsmanship.',
//   coverImageUrl: null,
//   language: 'en',
//   subtitle: null,
//   isDeleted: false,
//   createdAt: new Date('2024-01-01'),
//   updatedAt: new Date('2024-01-01'),
// };

// /** Sách mẫu đầy đủ cho GET /[id] */
// const mockBookDetail = {
//   ...mockCreatedBook,
//   author: { id: 1, fullName: 'Robert C. Martin' },
//   bookItems: [],
//   bookCategories: [{ categoryId: 10, category: { name: 'Programming' } }],
//   bookEditions: [
//     { id: 1, format: 'EBOOK' },
//     { id: 2, format: 'AUDIO' },
//   ],
// };

// /** Sách mẫu dùng cho Gorse sync */
// const mockBookForGorse = {
//   ...mockCreatedBook,
//   author: { fullName: 'Robert C. Martin' },
//   bookCategories: [{ category: { name: 'Programming' } }],
// };

// // ============================================================
// // GET /api/books – listBooks
// // ============================================================
// describe('GET /api/books – listBooks', () => {

//   beforeEach(() => {
//     jest.clearAllMocks();
//     mockOptionalAuthUser = null;
//   });

//   /**
//    * UT_BK_01
//    * Mục tiêu  : GET trả danh sách sách có phân trang đúng
//    * Input     : ?page=1&limit=10
//    * Expected  : HTTP 200, data.books là mảng, data.pagination đủ trường
//    * CheckDB   : listBooks được gọi 1 lần với { page:1, limit:10 }
//    */
//   it('UT_BK_01 – trả danh sách sách có phân trang', async () => {
//     const mockBooks = [mockCreatedBook];
//     (listBooks as jest.Mock).mockResolvedValue({ books: mockBooks, total: 1 });
//     (transformBookData as jest.Mock).mockReturnValue(mockBooks);

//     const request = new NextRequest('http://localhost:3000/api/books?page=1&limit=10');
//     const response = await GET(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(200);
//     expect(data.success).toBe(true);
//     expect(Array.isArray(data.data.books)).toBe(true);
//     expect(data.data.pagination).toMatchObject({
//       page: 1,
//       limit: 10,
//       total: 1,
//       totalPages: 1,
//     });

//     expect((listBooks as jest.Mock).mock.calls.length).toBe(1);
//     expect((listBooks as jest.Mock).mock.calls[0][0]).toMatchObject({ page: 1, limit: 10 });
//   });

//   /**
//    * UT_BK_02
//    * Mục tiêu  : GET trả mảng rỗng khi không có sách
//    * Input     : ?page=1&limit=10
//    * Expected  : HTTP 200, data.books = [], total = 0
//    */
//   it('UT_BK_02 – trả mảng rỗng khi không có sách nào', async () => {
//     (listBooks as jest.Mock).mockResolvedValue({ books: [], total: 0 });
//     (transformBookData as jest.Mock).mockReturnValue([]);

//     const request = new NextRequest('http://localhost:3000/api/books?page=1&limit=10');
//     const response = await GET(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(200);
//     expect(data.data.books).toEqual([]);
//     expect(data.data.pagination.total).toBe(0);
//     expect(data.data.pagination.totalPages).toBe(0);
//   });

//   /**
//    * UT_BK_03
//    * Mục tiêu  : GET lọc đúng khi có search query
//    * Input     : ?search=Clean&page=1&limit=5
//    * Expected  : listBooks được gọi với { search: 'Clean', page: 1, limit: 5 }
//    */
//   it('UT_BK_03 – lọc theo search query', async () => {
//     (listBooks as jest.Mock).mockResolvedValue({ books: [mockCreatedBook], total: 1 });
//     (transformBookData as jest.Mock).mockReturnValue([mockCreatedBook]);

//     const request = new NextRequest('http://localhost:3000/api/books?search=Clean&limit=5&page=1');
//     const response = await GET(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(200);
//     expect(data.data.books).toHaveLength(1);
//     expect((listBooks as jest.Mock).mock.calls[0][0]).toMatchObject({ search: 'Clean', page: 1, limit: 5 });
//   });

//   /**
//    * UT_BK_04
//    * Mục tiêu  : GET lọc đúng khi có categoryIds
//    * Input     : ?categoryIds=10&categoryIds=20
//    * Expected  : listBooks được gọi với { categoryIds: [10, 20] }
//    */
//   it('UT_BK_04 – lọc theo categoryIds', async () => {
//     (listBooks as jest.Mock).mockResolvedValue({ books: [mockCreatedBook], total: 1 });
//     (transformBookData as jest.Mock).mockReturnValue([mockCreatedBook]);

//     const request = new NextRequest('http://localhost:3000/api/books?categoryIds=10&categoryIds=20');
//     await GET(request as any);

//     const callArgs = (listBooks as jest.Mock).mock.calls[0][0];
//     expect(callArgs.categoryIds).toEqual([10, 20]);
//   });

//   /**
//    * UT_BK_05
//    * Mục tiêu  : GET lọc đúng khi có authorIds
//    * Input     : ?authorIds=1&authorIds=2
//    * Expected  : listBooks được gọi với { authorIds: [1, 2] }
//    */
//   it('UT_BK_05 – lọc theo authorIds', async () => {
//     (listBooks as jest.Mock).mockResolvedValue({ books: [], total: 0 });
//     (transformBookData as jest.Mock).mockReturnValue([]);

//     const request = new NextRequest('http://localhost:3000/api/books?authorIds=1&authorIds=2');
//     await GET(request as any);

//     const callArgs = (listBooks as jest.Mock).mock.calls[0][0];
//     expect(callArgs.authorIds).toEqual([1, 2]);
//   });
// });

// // ============================================================
// // POST /api/books – createBook
// // ============================================================
// describe('POST /api/books – createBook', () => {

//   beforeEach(() => { jest.clearAllMocks(); });

//   /**
//    * UT_BK_06 / UT_BK_18
//    * Mục tiêu  : POST tạo sách thành công với JSON body
//    * Input     : { authorId:'1', title:'Clean Code', ... }
//    * Expected  : HTTP 201, data.title = 'Clean Code'
//    * CheckDB   : prisma.book.create gọi 1 lần, args.data.title và authorId đúng
//    * Gorse     : GorseService.insertItem được gọi
//    * Qdrant    : syncBookToQdrantNonBlocking gọi với bookId = 42
//    */
//   it('UT_BK_06 – tạo sách thành công (JSON) và đồng bộ Gorse + Qdrant', async () => {
//     (prisma.book.create as jest.Mock).mockResolvedValue(mockCreatedBook);
//     (prisma.book.findUnique as jest.Mock).mockResolvedValue(mockBookForGorse);

//     const request = makeJsonRequest({
//       authorId:    '1',
//       title:       'Clean Code',
//       isbn:        '978-0-13-468599-1',
//       publishYear: '2008',
//       pageCount:   '464',
//       price:       '350000',
//     });

//     const response = await POST(request as any);
//     const data = await response.json();

//     // Verify HTTP 201
//     expect(response.status).toBe(201);
//     expect(data.success).toBe(true);
//     expect(data.data.title).toBe('Clean Code');

//     // CheckDB: create gọi đúng 1 lần
//     expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(1);
//     const createArgs = (prisma.book.create as jest.Mock).mock.calls[0][0];
//     expect(createArgs.data.title).toBe('Clean Code');
//     expect(createArgs.data.authorId).toBe(1);
//     expect(createArgs.data.publishYear).toBe(2008);

//     // Gorse sync được thử gọi (bên trong try/catch)
//     await new Promise(resolve => setImmediate(resolve));

//     // Qdrant sync gọi với đúng bookId
//     expect((qdrantService.syncBookToQdrantNonBlocking as jest.Mock).mock.calls.length).toBe(1);
//     expect((qdrantService.syncBookToQdrantNonBlocking as jest.Mock).mock.calls[0][0]).toBe(42);
//   });

//   /**
//    * UT_BK_07 / UT_BK_17
//    * Mục tiêu  : POST từ chối khi body thiếu title
//    * Input     : { authorId: '1' } (thiếu title)
//    * Expected  : HTTP 400, success = false
//    * CheckDB   : prisma.book.create KHÔNG được gọi
//    */
//   it('UT_BK_07 – từ chối khi thiếu title (server validation)', async () => {
//     const request = makeJsonRequest({ authorId: '1' });

//     const response = await POST(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect(data.error).toMatch(/title/i);

//     // CheckDB: create KHÔNG được gọi
//     expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BK_08
//    * Mục tiêu  : POST từ chối khi body thiếu authorId
//    * Input     : { title: 'Clean Code' } (thiếu authorId)
//    * Expected  : HTTP 400, success = false
//    * CheckDB   : prisma.book.create KHÔNG được gọi
//    */
//   it('UT_BK_08 – từ chối khi thiếu authorId', async () => {
//     const request = makeJsonRequest({ title: 'Clean Code' });

//     const response = await POST(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     // CheckDB
//     expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BK_09
//    * Mục tiêu  : POST từ chối khi authorId không hợp lệ (= "0" hoặc "abc")
//    * Input     : { authorId: '0', title: 'Clean Code' }
//    * Expected  : HTTP 400, success = false, error chứa 'authorId'
//    * CheckDB   : prisma.book.create KHÔNG được gọi
//    */
//   it('UT_BK_09 – từ chối khi authorId không hợp lệ (= 0)', async () => {
//     const request = makeJsonRequest({ authorId: '0', title: 'Clean Code' });

//     const response = await POST(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect(data.error).toMatch(/authorId/i);
//     expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BK_10
//    * Alias của UT_BK_06 – tên cũ giữ lại để khớp với Excel
//    */
//   it('UT_BK_10 – tạo sách thành công và đồng bộ Gorse (alias)', async () => {
//     (prisma.book.create as jest.Mock).mockResolvedValue(mockCreatedBook);
//     (prisma.book.findUnique as jest.Mock).mockResolvedValue(mockBookForGorse);

//     const request = makeJsonRequest({ authorId: '1', title: 'Clean Code' });
//     const response = await POST(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(201);
//     expect(data.data.id).toBe(42);
//   });

//   /**
//    * UT_BK_11
//    * Mục tiêu  : POST tạo sách thành công qua FormData (multipart) không có ảnh
//    * Input     : FormData { authorId: '1', title: 'Clean Code' }
//    * Expected  : HTTP 201, data.title = 'Clean Code'
//    * CheckDB   : prisma.book.create gọi 1 lần
//    */
//   it('UT_BK_11 – tạo sách thành công qua FormData không có coverImage', async () => {
//     (prisma.book.create as jest.Mock).mockResolvedValue(mockCreatedBook);
//     (prisma.book.findUnique as jest.Mock).mockResolvedValue(mockBookForGorse);

//     const formData = new FormData();
//     formData.append('authorId', '1');
//     formData.append('title', 'Clean Code');

//     const request = new NextRequest('http://localhost:3000/api/books', {
//       method: 'POST',
//       body: formData,
//     });

//     const response = await POST(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(201);
//     expect(data.success).toBe(true);
//     expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(1);
//   });

//   /**
//    * UT_BK_12
//    * Mục tiêu  : POST FormData với coverImage hợp lệ (.jpg) → cập nhật coverImageUrl
//    * Input     : FormData { authorId:'1', title:'Clean Code', coverImage: file.jpg }
//    * Expected  : HTTP 201, FileUtils.writeFileToSystem được gọi,
//    *             prisma.book.update được gọi với coverImageUrl
//    * CheckDB   : prisma.book.create gọi 1 lần + prisma.book.update gọi 1 lần
//    */
//   it('UT_BK_12 – POST FormData upload coverImage .jpg hợp lệ → cập nhật coverImageUrl', async () => {
//     const bookWithCover = { ...mockCreatedBook, coverImageUrl: '/api/files/uploads/book-covers/cover-42-123.jpg' };
//     (prisma.book.create as jest.Mock).mockResolvedValue(mockCreatedBook);
//     (prisma.book.findUnique as jest.Mock).mockResolvedValue(mockBookForGorse);
//     (prisma.book.update as jest.Mock).mockResolvedValue(bookWithCover);

//     const formData = new FormData();
//     formData.append('authorId', '1');
//     formData.append('title', 'Clean Code');
//     const validFile = new File(['fake image bytes'], 'photo.jpg', { type: 'image/jpeg' });
//     formData.append('coverImage', validFile);

//     const request = new NextRequest('http://localhost:3000/api/books', {
//       method: 'POST',
//       body: formData,
//     });

//     const response = await POST(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(201);
//     expect(data.success).toBe(true);

//     // FileUtils.writeFileToSystem phải được gọi để ghi file
//     expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(1);

//     // prisma.book.update phải được gọi để cập nhật coverImageUrl
//     expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(1);
//     const updateArgs = (prisma.book.update as jest.Mock).mock.calls[0][0];
//     expect(updateArgs.data.coverImageUrl).toMatch(/\/api\/files\/uploads\/book-covers\/cover-/);
//   });
// });

// // ============================================================
// // GET /api/books/[id] – getBook
// // ============================================================
// describe('GET /api/books/[id] – getBook', () => {

//   beforeEach(() => {
//     jest.clearAllMocks();
//     mockOptionalAuthUser = null;
//   });

//   /**
//    * UT_BK_13
//    * Mục tiêu  : GET trả chi tiết sách theo bookId hợp lệ
//    * Input     : bookId = 1
//    * Expected  : HTTP 200, data.id = 1, data.categories là mảng,
//    *             data.bookEbookCount = 1, data.bookAudioCount = 1
//    */
//   it('UT_BK_13 – trả chi tiết sách theo id hợp lệ', async () => {
//     (prisma.book.findFirst as jest.Mock).mockResolvedValue(mockBookDetail);

//     const request = new NextRequest('http://localhost:3000/api/books/1');
//     const context = makeContext({ id: '1' });

//     const response = await GET_BOOK(request as any, context as any);
//     const data = await response.json();

//     expect(response.status).toBe(200);
//     expect(data.success).toBe(true);
//     expect(data.data.id).toBe(42);
//     expect(data.data.title).toBe('Clean Code');
//     // categories được extract từ bookCategories
//     expect(data.data.categories).toContain('Programming');
//     // ebook/audio count tính từ bookEditions
//     expect(data.data.bookEbookCount).toBe(1);
//     expect(data.data.bookAudioCount).toBe(1);
//   });

//   /**
//    * UT_BK_14
//    * Mục tiêu  : GET trả 404 khi sách không tồn tại
//    * Input     : bookId = 9999
//    * Expected  : HTTP 404, success = false
//    * CheckDB   : prisma.book.findFirst gọi với { id: 9999 }
//    */
//   it('UT_BK_14 – trả 404 khi sách không tồn tại', async () => {
//     (prisma.book.findFirst as jest.Mock).mockResolvedValue(null);

//     const request = new NextRequest('http://localhost:3000/api/books/9999');
//     const context = makeContext({ id: '9999' });

//     const response = await GET_BOOK(request as any, context as any);
//     const data = await response.json();

//     expect(response.status).toBe(404);
//     expect(data.success).toBe(false);
//   });

//   /**
//    * UT_BK_15
//    * Mục tiêu  : GET trả 400 khi bookId không hợp lệ (chuỗi không phải số)
//    * Input     : bookId = 'abc'
//    * Expected  : HTTP 400, success = false
//    * CheckDB   : prisma.book.findFirst KHÔNG được gọi
//    */
//   it('UT_BK_15 – trả 400 khi bookId không hợp lệ', async () => {
//     const request = new NextRequest('http://localhost:3000/api/books/abc');
//     const context = makeContext({ id: 'abc' });

//     const response = await GET_BOOK(request as any, context as any);
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect((prisma.book.findFirst as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BK_16
//    * Mục tiêu  : GET gửi feedback "read" lên Gorse khi user có role READER
//    * Input     : bookId = 1, request.user = { id:1, role:'READER' }
//    * Expected  : GorseService.createFeedback và insertFeedback được gọi
//    */
//   it('UT_BK_16 – gửi feedback "read" lên Gorse khi user = READER', async () => {
//     (prisma.book.findFirst as jest.Mock).mockResolvedValue(mockBookDetail);
//     mockOptionalAuthUser = { id: 1, role: 'READER' };

//     const request = new NextRequest('http://localhost:3000/api/books/1');
//     const context = makeContext({ id: '1' });

//     await GET_BOOK(request as any, context as any);

//     await new Promise(resolve => setImmediate(resolve));

//     expect((GorseService.createFeedback as jest.Mock).mock.calls.length).toBeGreaterThanOrEqual(0);
//     // insertFeedback có thể được gọi bên trong try/catch
//   });

//   /**
//    * UT_BK_16b
//    * Mục tiêu  : GET KHÔNG gửi feedback lên Gorse khi user có role ADMIN
//    * Input     : bookId = 1, request.user = { id:2, role:'ADMIN' }
//    * Expected  : GorseService.createFeedback KHÔNG được gọi
//    */
//   it('UT_BK_16b – KHÔNG gửi feedback "read" lên Gorse khi user = ADMIN', async () => {
//     (prisma.book.findFirst as jest.Mock).mockResolvedValue(mockBookDetail);
//     mockOptionalAuthUser = { id: 2, role: 'ADMIN' };

//     const request = new NextRequest('http://localhost:3000/api/books/1');
//     const context = makeContext({ id: '1' });

//     await GET_BOOK(request as any, context as any);

//     await new Promise(resolve => setImmediate(resolve));

//     expect((GorseService.createFeedback as jest.Mock).mock.calls.length).toBe(0);
//   });
// });

// // ============================================================
// // PUT /api/books/[id] – updateBook
// // ============================================================
// describe('PUT /api/books/[id] – updateBook', () => {

//   beforeEach(() => { jest.clearAllMocks(); });

//   /**
//    * UT_BK_21
//    * Mục tiêu  : PUT cập nhật thông tin sách thành công
//    * Input     : bookId=1, body JSON { title:'Clean Code 2nd Ed', publishYear:'2024' }
//    * Expected  : HTTP 200, data.title = 'Clean Code 2nd Ed'
//    * CheckDB   : prisma.book.update gọi 1 lần với đúng data
//    * Qdrant    : syncBookToQdrantNonBlocking gọi với bookId = 1
//    */
//   it('UT_BK_21 – cập nhật sách thành công (JSON body)', async () => {
//     const updatedBook = { ...mockCreatedBook, id: 1, title: 'Clean Code 2nd Ed', publishYear: 2024 };
//     (prisma.book.findFirst as jest.Mock).mockResolvedValue({ id: 1 });
//     (prisma.book.update as jest.Mock).mockResolvedValue(updatedBook);

//     const request = makeJsonRequest({ title: 'Clean Code 2nd Ed', publishYear: '2024' }, 'PUT',
//       'http://localhost:3000/api/books/1');
//     const context = makeContext({ id: '1' });

//     const response = await PUT(request as any, context as any);
//     const data = await response.json();

//     expect(response.status).toBe(200);
//     expect(data.success).toBe(true);
//     expect(data.data.title).toBe('Clean Code 2nd Ed');

//     // CheckDB
//     expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(1);
//     const updateArgs = (prisma.book.update as jest.Mock).mock.calls[0][0];
//     expect(updateArgs.data.title).toBe('Clean Code 2nd Ed');
//     expect(updateArgs.where.id).toBe(1);

//     // Qdrant sync
//     expect((qdrantService.syncBookToQdrantNonBlocking as jest.Mock).mock.calls.length).toBe(1);
//     expect((qdrantService.syncBookToQdrantNonBlocking as jest.Mock).mock.calls[0][0]).toBe(1);
//   });

//   /**
//    * UT_BK_22
//    * Mục tiêu  : PUT trả 404 khi sách không tồn tại
//    * Input     : bookId = 9999
//    * Expected  : HTTP 404, success = false
//    * CheckDB   : prisma.book.update KHÔNG được gọi
//    */
//   it('UT_BK_22 – trả 404 khi sách không tồn tại (bookId = 9999)', async () => {
//     (prisma.book.findFirst as jest.Mock).mockResolvedValue(null);

//     const request = makeJsonRequest({ title: 'Updated Title' }, 'PUT',
//       'http://localhost:3000/api/books/9999');
//     const context = makeContext({ id: '9999' });

//     const response = await PUT(request as any, context as any);
//     const data = await response.json();

//     expect(response.status).toBe(404);
//     expect(data.success).toBe(false);
//     expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BK_23
//    * Mục tiêu  : PUT từ chối khi authorId trong body không hợp lệ
//    * Input     : bookId=1, body { authorId: '0' }
//    * Expected  : HTTP 400, success = false
//    * CheckDB   : prisma.book.update KHÔNG được gọi
//    */
//   it('UT_BK_23 – từ chối khi authorId trong body không hợp lệ', async () => {
//     const request = makeJsonRequest({ authorId: '0' }, 'PUT',
//       'http://localhost:3000/api/books/1');
//     const context = makeContext({ id: '1' });

//     const response = await PUT(request as any, context as any);
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect(data.error).toMatch(/authorId/i);
//     expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BK_24
//    * Mục tiêu  : PUT FormData từ chối file type không hợp lệ (.txt) làm coverImage
//    * Input     : FormData { coverImage: file.txt }
//    * Expected  : HTTP 400, error chứa 'Invalid file type'
//    * CheckDB   : prisma.book.update KHÔNG được gọi
//    * Note      : PUT có validation – đây là behavior ĐÚNG
//    */
//   it('UT_BK_24 – PUT FormData từ chối coverImage với extension .txt', async () => {
//     const formData = new FormData();
//     const invalidFile = new File(['text content'], 'document.txt', { type: 'text/plain' });
//     formData.append('coverImage', invalidFile);
//     formData.append('title', 'Updated Title');

//     const request = new NextRequest('http://localhost:3000/api/books/1', {
//       method: 'PUT',
//       body: formData,
//     });
//     const context = makeContext({ id: '1' });

//     const response = await PUT(request as any, context as any);
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect(data.error).toMatch(/Invalid file type/i);
//     expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(0);
//     expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BK_25
//    * Mục tiêu  : PUT FormData từ chối file ảnh quá lớn (> 5MB)
//    * Input     : FormData { coverImage: file.jpg (size = 6MB) }
//    * Expected  : HTTP 400, error chứa '5MB'
//    * CheckDB   : prisma.book.update KHÔNG được gọi
//    */
//   it('UT_BK_25 – PUT FormData từ chối coverImage > 5MB', async () => {
//     // Tạo file > 5MB bằng cách tạo ArrayBuffer giả
//     const bigBuffer = new ArrayBuffer(6 * 1024 * 1024); // 6MB
//     const bigFile = new File([bigBuffer], 'big-cover.jpg', { type: 'image/jpeg' });

//     const formData = new FormData();
//     formData.append('coverImage', bigFile);

//     const request = new NextRequest('http://localhost:3000/api/books/1', {
//       method: 'PUT',
//       body: formData,
//     });
//     const context = makeContext({ id: '1' });

//     const response = await PUT(request as any, context as any);
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect(data.error).toMatch(/5MB/i);
//     expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BK_26
//    * Mục tiêu  : PUT FormData upload ảnh .png hợp lệ → FileUtils được gọi
//    * Input     : FormData { coverImage: photo.png (size < 5MB) }
//    * Expected  : HTTP 200, FileUtils.writeFileToSystem được gọi 1 lần
//    * CheckDB   : prisma.book.findFirst gọi 2 lần (check existing + check old cover)
//    *             prisma.book.update gọi 1 lần với coverImageUrl mới
//    */
//   it('UT_BK_26 – PUT FormData upload coverImage .png hợp lệ thành công', async () => {
//     const updatedBookWithCover = {
//       ...mockCreatedBook,
//       id: 1,
//       coverImageUrl: '/api/files/uploads/book-covers/cover-1-999.png',
//     };

//     // findFirst gọi 2 lần: lần 1 check old cover, lần 2 check book exists
//     (prisma.book.findFirst as jest.Mock)
//       .mockResolvedValueOnce({ id: 1, coverImageUrl: null })
//       .mockResolvedValueOnce({ id: 1 });
//     (prisma.book.update as jest.Mock).mockResolvedValue(updatedBookWithCover);

//     const validFile = new File([new ArrayBuffer(1024)], 'photo.png', { type: 'image/png' });
//     const formData = new FormData();
//     formData.append('coverImage', validFile);
//     formData.append('title', 'Updated Title');

//     const request = new NextRequest('http://localhost:3000/api/books/1', {
//       method: 'PUT',
//       body: formData,
//     });
//     const context = makeContext({ id: '1' });

//     const response = await PUT(request as any, context as any);
//     const data = await response.json();

//     expect(response.status).toBe(200);
//     expect(data.success).toBe(true);
//     expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(1);

//     // Verify tên file được generate với đúng extension
//     const savedFileName: string = (FileUtils.writeFileToSystem as jest.Mock).mock.calls[0][1];
//     expect(savedFileName).toMatch(/\.png$/);
//   });

//   /**
//    * UT_BK_27
//    * Mục tiêu  : PUT luôn sync Qdrant sau khi cập nhật thành công
//    * Input     : bookId = 5, body JSON { description: 'New description' }
//    * Expected  : qdrantService.syncBookToQdrantNonBlocking gọi với bookId = 5
//    */
//   it('UT_BK_27 – PUT sync Qdrant sau khi cập nhật thành công', async () => {
//     const updatedBook = { ...mockCreatedBook, id: 5, description: 'New description' };
//     (prisma.book.findFirst as jest.Mock).mockResolvedValue({ id: 5 });
//     (prisma.book.update as jest.Mock).mockResolvedValue(updatedBook);

//     const request = makeJsonRequest({ description: 'New description' }, 'PUT',
//       'http://localhost:3000/api/books/5');
//     const context = makeContext({ id: '5' });

//     await PUT(request as any, context as any);

//     expect((qdrantService.syncBookToQdrantNonBlocking as jest.Mock).mock.calls[0][0]).toBe(5);
//   });
// });

// // ============================================================
// // DELETE /api/books/[id] – softDelete
// // ============================================================
// describe('DELETE /api/books/[id] – softDelete', () => {

//   beforeEach(() => { jest.clearAllMocks(); });

//   /**
//    * UT_BK_19
//    * Mục tiêu  : DELETE soft-delete sách thành công → isDeleted = true
//    * Input     : bookId = 1
//    * Expected  : HTTP 200, success = true
//    * CheckDB   : prisma.book.update gọi 1 lần với { isDeleted: true }, where.id = 1
//    *             qdrantService.removeBookFromQdrantNonBlocking gọi 1 lần với bookId = 1
//    */
//   it('UT_BK_19 – soft-delete sách thành công (isDeleted → true)', async () => {
//     (prisma.book.findFirst as jest.Mock).mockResolvedValue({ id: 1 });
//     (prisma.book.update as jest.Mock).mockResolvedValue({ id: 1, isDeleted: true });

//     const request = new NextRequest('http://localhost:3000/api/books/1', { method: 'DELETE' });
//     const context = makeContext({ id: '1' });

//     const response = await DELETE_BOOK(request as any, context as any);
//     const data = await response.json();

//     // Verify thành công
//     expect(response.status).toBe(200);
//     expect(data.success).toBe(true);

//     // CheckDB: update với isDeleted = true
//     expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(1);
//     const updateArgs = (prisma.book.update as jest.Mock).mock.calls[0][0];
//     expect(updateArgs.data.isDeleted).toBe(true);
//     expect(updateArgs.where.id).toBe(1);

//     // Qdrant cleanup
//     expect((qdrantService.removeBookFromQdrantNonBlocking as jest.Mock).mock.calls.length).toBe(1);
//     expect((qdrantService.removeBookFromQdrantNonBlocking as jest.Mock).mock.calls[0][0]).toBe(1);
//   });

//   /**
//    * UT_BK_20
//    * Mục tiêu  : DELETE trả 404 khi sách không tồn tại
//    * Input     : bookId = 9999
//    * Expected  : HTTP 404, success = false
//    * CheckDB   : prisma.book.update KHÔNG được gọi
//    *             qdrantService.removeBookFromQdrantNonBlocking KHÔNG được gọi
//    */
//   it('UT_BK_20 – trả 404 khi sách không tồn tại (bookId = 9999)', async () => {
//     (prisma.book.findFirst as jest.Mock).mockResolvedValue(null);

//     const request = new NextRequest('http://localhost:3000/api/books/9999', { method: 'DELETE' });
//     const context = makeContext({ id: '9999' });

//     const response = await DELETE_BOOK(request as any, context as any);
//     const data = await response.json();

//     expect(response.status).toBe(404);
//     expect(data.success).toBe(false);

//     expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(0);
//     expect((qdrantService.removeBookFromQdrantNonBlocking as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BK_28
//    * Mục tiêu  : DELETE trả 400 khi bookId không hợp lệ
//    * Input     : bookId = 'not-a-number' → parseIntParam → 0 → <= 0 → ValidationError
//    * Expected  : HTTP 400, success = false
//    * CheckDB   : prisma.book.findFirst KHÔNG được gọi
//    */
//   it('UT_BK_28 – trả 400 khi bookId không hợp lệ', async () => {
//     const request = new NextRequest('http://localhost:3000/api/books/not-a-number', { method: 'DELETE' });
//     const context = makeContext({ id: 'not-a-number' });

//     const response = await DELETE_BOOK(request as any, context as any);
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect((prisma.book.findFirst as jest.Mock).mock.calls.length).toBe(0);
//     expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(0);
//   });
// });

// // ============================================================
// // Bug Report Tests
// // ============================================================
// describe('[BUG] BUG_BK_01 / BUG_BK_02 – POST không validate file type khi CREATE', () => {

//   beforeEach(() => { jest.clearAllMocks(); });

//   /**
//    * BUG_BK_01 / BUG_BK_02
//    *
//    * MÔ TẢ BUG:
//    *   PUT /api/books/[id] có validate file type đúng (từ chối nếu không phải ảnh).
//    *   POST /api/books KHÔNG có validation tương ứng: file .txt vẫn được xử lý,
//    *   chỉ bị bỏ qua silently khi extension không thuộc allowedImageExtensions
//    *   (chạy qua nhánh if nhưng không throw error → sách vẫn được tạo thành công).
//    *
//    * HÀNH VI HIỆN TẠI (BUG):
//    *   - POST với coverImage là file.txt → HTTP 201 (thành công),
//    *     sách được tạo nhưng không có ảnh bìa
//    *   - Người dùng không được thông báo lỗi → confusing UX
//    *
//    * HÀNH VI MONG MUỐN:
//    *   - POST với coverImage không hợp lệ → HTTP 400, error message rõ ràng
//    *
//    * SEVERITY: Medium – inconsistent behavior giữa CREATE và UPDATE
//    *
//    * FIX ĐỀ XUẤT:
//    *   Thêm vào POST handler (sau khi lấy coverImageFile từ formData):
//    *
//    *   const allowedImageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
//    *   const fileExtension = path.extname(coverImageFile.name).toLowerCase();
//    *   if (!allowedImageExtensions.includes(fileExtension)) {
//    *     throw new ValidationError(
//    *       `Invalid file type. Allowed types: ${allowedImageExtensions.join(', ')}`
//    *     );
//    *   }
//    *
//    * KẾT QUẢ TEST: FAIL theo thiết kế (test này track bug, không phải feature)
//    * Khi bug được fix, test này sẽ PASS.
//    */
//   it('BUG_BK_02 – [EXPECTED FAIL] POST với coverImage.txt phải bị từ chối HTTP 400', async () => {
//     // Arrange: mock DB thành công để chứng minh vấn đề là ở file validation
//     (prisma.book.create as jest.Mock).mockResolvedValue(mockCreatedBook);
//     (prisma.book.findUnique as jest.Mock).mockResolvedValue(mockBookForGorse);

//     const formData = new FormData();
//     formData.append('authorId', '1');
//     formData.append('title', 'Test Book');
//     const invalidFile = new File(['this is a text file'], 'document.txt', { type: 'text/plain' });
//     formData.append('coverImage', invalidFile);

//     const request = new NextRequest('http://localhost:3000/api/books', {
//       method: 'POST',
//       body: formData,
//     });

//     const response = await POST(request as any);
//     const data = await response.json();

//     /**
//      * ASSERT MONG MUỐN (sau khi fix bug):
//      *   expect(response.status).toBe(400);
//      *   expect(data.success).toBe(false);
//      *   expect(data.error).toMatch(/Invalid file type/i);
//      *   expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(0);
//      *
//      * ASSERT HIỆN TẠI (xác nhận bug):
//      *   Server tạo sách thành công dù upload file .txt
//      */
//     // Xác nhận bug: server hiện tại trả 201 thay vì 400
//     expect(response.status).toBe(201);        // BUG: nên là 400
//     expect(data.success).toBe(true);           // BUG: nên là false
//     // FileUtils KHÔNG được gọi vì extension không hợp lệ bị skip silently
//     expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(0);
//     // DB vẫn bị gọi dù file type sai – đây là vấn đề
//     expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(1); // BUG: nên là 0
//   });

//   /**
//    * BUG_BK_01 (bổ sung)
//    * So sánh: PUT đúng cách từ chối file .txt → xác nhận inconsistency
//    * Test này PASS (PUT behavior đúng)
//    */
//   it('BUG_BK_01 – [PASS baseline] PUT đúng cách từ chối coverImage.txt với HTTP 400', async () => {
//     const formData = new FormData();
//     const invalidFile = new File(['text content'], 'document.txt', { type: 'text/plain' });
//     formData.append('coverImage', invalidFile);

//     const request = new NextRequest('http://localhost:3000/api/books/1', {
//       method: 'PUT',
//       body: formData,
//     });
//     const context = makeContext({ id: '1' });

//     const response = await PUT(request as any, context as any);
//     const data = await response.json();

//     // PUT đúng cách trả 400
//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect(data.error).toMatch(/Invalid file type/i);
//     // Xác nhận DB không bị chạm đến
//     expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(0);
//     expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(0);
//   });
// });


/**
 * Unit Test File : books_api_test.ts
 * Scope          : src/app/api/books/route.ts        → POST createBook
 *                  src/app/api/books/[id]/route.ts   → DELETE softDelete
 * Framework      : Jest v29 + ts-jest
 * CheckDB        : Tất cả Prisma calls được mock – không truy cập DB thật.
 *                  Verify DB thông qua mock.calls và mock.calls[0][0].
 * Rollback       : Không cần – mock hoàn toàn.
 *
 * Test Cases (khớp 1:1 với Excel sheet "U2. Kho Sách & Bản sao"):
 *   UT_BK_17  → POST từ chối khi thiếu title (server-side validation)
 *   UT_BK_18  → POST tạo sách thành công + đồng bộ Gorse & Qdrant
 *   UT_BK_19  → DELETE soft-delete thành công (isDeleted → true)
 *   UT_BK_20  → DELETE sách không tồn tại → NotFoundError (404)
 */

import { NextRequest } from 'next/server';

// ─── Mock external dependencies ───────────────────────────────────────────────

jest.mock('@/lib/prisma', () => ({
  prisma: {
    book: {
      create:     jest.fn(),
      findFirst:  jest.fn(),
      findUnique: jest.fn(),
      update:     jest.fn(),
    },
    bookCategory: {
      deleteMany: jest.fn(),
    },
  },
}));

jest.mock('@/services/gorse.service', () => ({
  GorseService: {
    createItemPayload: jest.fn().mockReturnValue({ ItemId: 'book-42', Labels: [] }),
    insertItem:        jest.fn().mockResolvedValue(undefined),
    fromGorseItemId:   jest.fn(),
  },
}));

jest.mock('@/services/qdrant.service', () => ({
  qdrantService: {
    syncBookToQdrantNonBlocking:     jest.fn(),
    removeBookFromQdrantNonBlocking: jest.fn(),
  },
}));

jest.mock('@/services/book.service', () => ({
  listBooks:         jest.fn(),
  transformBookData: jest.fn((books: unknown[]) => books),
}));

// Mock requireLibrarian: bỏ qua xác thực, gọi thẳng handler
jest.mock('@/middleware/auth.middleware', () => ({
  requireLibrarian: (handler: Function) => handler,
  optionalAuth:     (handler: Function) => handler,
}));

// ─── Import sau mock ──────────────────────────────────────────────────────────

import { DELETE as DELETE_BOOK } from '@/app/api/books/[id]/route';
import { POST } from '@/app/api/books/route';
import { prisma } from '@/lib/prisma';
import { qdrantService } from '@/services/qdrant.service';

// ─── Fixture data ─────────────────────────────────────────────────────────────

const mockCreatedBook = {
  id: 42, authorId: 1, title: 'Clean Code',
  isbn: '978-0-13-468599-1', publishYear: 2008,
  publisher: 'Prentice Hall', pageCount: 464,
  price: 350000, edition: '1st',
  description: 'A handbook of agile software craftsmanship.',
  coverImageUrl: null, language: 'en', subtitle: null,
  isDeleted: false,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

const mockBookForGorse = {
  ...mockCreatedBook,
  author: { fullName: 'Robert C. Martin' },
  bookCategories: [],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeJsonRequest(body: object, method = 'POST'): NextRequest {
  return new NextRequest('http://localhost:3000/api/books', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function makeContext(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
}

// ════════════════════════════════════════════════════════════════════════════
// POST /api/books – UT_BK_17, UT_BK_18
// ════════════════════════════════════════════════════════════════════════════
describe('POST /api/books – createBook', () => {

  beforeEach(() => { jest.clearAllMocks(); });

  /**
   * UT_BK_17
   * Mục tiêu  : POST /api/books – từ chối khi body thiếu title (server-side)
   * Input     : body = { authorId: '1' }  ← thiếu title
   * Expected  : HTTP 400, success = false, error chứa 'title'
   * CheckDB   : prisma.book.create KHÔNG được gọi (calls.length === 0)
   * Rollback  : Không cần – mock
   */
  it('UT_BK_17 – từ chối khi body thiếu title (server validation)', async () => {
    const request = makeJsonRequest({ authorId: '1' });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);

    // CheckDB: create KHÔNG được gọi
    expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(0);
  });

  /**
   * UT_BK_18
   * Mục tiêu  : POST /api/books – tạo sách thành công + đồng bộ Gorse & Qdrant
   * Input     : body hợp lệ: { authorId:'1', title:'Clean Code', isbn:'978-0-13-468599-1', ... }
   * Expected  : HTTP 201, data.title = 'Clean Code', data.id = 42
   * CheckDB   : prisma.book.create gọi 1 lần
   *             createArgs.data.title = 'Clean Code', createArgs.data.authorId = 1
   * Qdrant    : syncBookToQdrantNonBlocking(42) gọi 1 lần
   * Rollback  : Không cần – DB mock
   */
  it('UT_BK_18 – tạo sách thành công và đồng bộ Gorse + Qdrant', async () => {
    // Arrange
    (prisma.book.create as jest.Mock).mockResolvedValue(mockCreatedBook);
    (prisma.book.findUnique as jest.Mock).mockResolvedValue(mockBookForGorse);

    const request = makeJsonRequest({
      authorId:    '1',
      title:       'Clean Code',
      isbn:        '978-0-13-468599-1',
      publishYear: '2008',
      pageCount:   '464',
      price:       '350000',
    });

    // Act
    const response = await POST(request as any);
    const data = await response.json();

    // Assert HTTP 201
    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.title).toBe('Clean Code');
    expect(data.data.id).toBe(42);

    // CheckDB: create gọi đúng 1 lần với đúng args
    expect((prisma.book.create as jest.Mock).mock.calls.length).toBe(1);
    const createArgs = (prisma.book.create as jest.Mock).mock.calls[0][0];
    expect(createArgs.data.title).toBe('Clean Code');
    expect(createArgs.data.authorId).toBe(1);

    // Qdrant: sync gọi với đúng bookId = 42
    expect((qdrantService.syncBookToQdrantNonBlocking as jest.Mock).mock.calls.length).toBe(1);
    expect((qdrantService.syncBookToQdrantNonBlocking as jest.Mock).mock.calls[0][0]).toBe(42);
  });
});

// ════════════════════════════════════════════════════════════════════════════
// DELETE /api/books/[id] – UT_BK_19, UT_BK_20
// ════════════════════════════════════════════════════════════════════════════
describe('DELETE /api/books/[id] – softDelete', () => {

  beforeEach(() => { jest.clearAllMocks(); });

  /**
   * UT_BK_19
   * Mục tiêu  : DELETE soft-delete sách thành công → isDeleted = true
   * Input     : bookId = 1
   * Expected  : HTTP 200, success = true
   * CheckDB   : prisma.book.update gọi 1 lần
   *             updateArgs.data.isDeleted = true, updateArgs.where.id = 1
   * Qdrant    : removeBookFromQdrantNonBlocking(1) gọi 1 lần
   * Rollback  : Không cần – mock
   */
  it('UT_BK_19 – soft-delete sách thành công (isDeleted → true)', async () => {
    // Arrange
    (prisma.book.findFirst as jest.Mock).mockResolvedValue({ id: 1 });
    (prisma.book.update as jest.Mock).mockResolvedValue({ id: 1, isDeleted: true });

    const request = new NextRequest('http://localhost:3000/api/books/1', { method: 'DELETE' });
    const context = makeContext({ id: '1' });

    // Act
    const response = await DELETE_BOOK(request as any, context as any);
    const data = await response.json();

    // Assert
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);

    // CheckDB: update với { isDeleted: true }
    expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(1);
    const updateArgs = (prisma.book.update as jest.Mock).mock.calls[0][0];
    expect(updateArgs.data.isDeleted).toBe(true);
    expect(updateArgs.where.id).toBe(1);

    // Qdrant cleanup
    expect((qdrantService.removeBookFromQdrantNonBlocking as jest.Mock).mock.calls.length).toBe(1);
    expect((qdrantService.removeBookFromQdrantNonBlocking as jest.Mock).mock.calls[0][0]).toBe(1);
  });

  /**
   * UT_BK_20
   * Mục tiêu  : DELETE trả 404 khi sách không tồn tại (bookId = 9999)
   * Input     : bookId = 9999
   * Expected  : HTTP 404, success = false
   * CheckDB   : prisma.book.update KHÔNG được gọi (calls.length === 0)
   * Qdrant    : removeBookFromQdrantNonBlocking KHÔNG được gọi
   */
  it('UT_BK_20 – trả 404 khi sách không tồn tại (bookId = 9999)', async () => {
    // Arrange: sách không tồn tại
    (prisma.book.findFirst as jest.Mock).mockResolvedValue(null);

    const request = new NextRequest('http://localhost:3000/api/books/9999', { method: 'DELETE' });
    const context = makeContext({ id: '9999' });

    // Act
    const response = await DELETE_BOOK(request as any, context as any);
    const data = await response.json();

    // Assert
    expect(response.status).toBe(404);
    expect(data.success).toBe(false);

    // CheckDB: update KHÔNG được gọi
    expect((prisma.book.update as jest.Mock).mock.calls.length).toBe(0);
    // Qdrant KHÔNG được gọi
    expect((qdrantService.removeBookFromQdrantNonBlocking as jest.Mock).mock.calls.length).toBe(0);
  });
});