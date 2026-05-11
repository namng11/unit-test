// import { NextRequest } from 'next/server';

// // ─── Mock external dependencies ───────────────────────────────────────────────

// jest.mock('@/lib/prisma', () => ({
//   prisma: {
//     bookEdition: {
//       findMany: jest.fn(),
//       count:    jest.fn(),
//       create:   jest.fn(),
//     },
//     book: {
//       findFirst: jest.fn(),
//     },
//   },
// }));

// jest.mock('@/lib/server-utils', () => ({
//   FileUtils: {
//     writeFileToSystem: jest.fn(),
//   },
// }));

// jest.mock('@/middleware/auth.middleware', () => ({
//   requireLibrarian: (handler: Function) => handler,
// }));

// // ─── Import sau mock ──────────────────────────────────────────────────────────

// import { GET, POST } from '@/app/api/book-editions/route';
// import { prisma } from '@/lib/prisma';
// import { FileUtils } from '@/lib/server-utils';

// // ─── Helpers ──────────────────────────────────────────────────────────────────

// function makeGetRequest(url: string): NextRequest {
//   return new NextRequest(url);
// }

// /**
//  * Tạo multipart request giả lập (FormData mock)
//  * Handler đọc dữ liệu qua request.formData() nên cần mock đúng interface
//  */
// function makeMultipartRequest(fields: Record<string, unknown>): any {
//   return {
//     headers: {
//       get: (name: string) =>
//         name.toLowerCase() === 'content-type'
//           ? 'multipart/form-data; boundary=----WebKitFormBoundary'
//           : null,
//     },
//     formData: async () => ({
//       get: (name: string) => fields[name] ?? null,
//     }),
//   };
// }

// // ─── Fixture ──────────────────────────────────────────────────────────────────

// const mockEdition = {
//   id:             1,
//   bookId:         1,
//   format:         'EBOOK',
//   isbn13:         '9780134685991',
//   fileFormat:     'PDF',
//   fileSizeBytes:  512000n,     // BigInt – phải serialize thành string '512000'
//   checksumSha256: 'abc123',
//   storageUrl:     'https://example.com/book.pdf',
//   drmType:        'NONE',
//   status:         'ACTIVE',
//   isDeleted:      false,
//   createdAt:      new Date('2024-05-20T00:00:00.000Z'),
//   updatedAt:      new Date('2024-05-20T00:00:00.000Z'),
//   book:           { id: 1, title: 'Clean Code' },
// };

// // ════════════════════════════════════════════════════════════════════════════
// // GET /api/book-editions – UT_BE_01, UT_BE_02, UT_BE_05 → UT_BE_08
// // ════════════════════════════════════════════════════════════════════════════
// describe('GET /api/book-editions – listBookEditions', () => {

//   beforeEach(() => { jest.clearAllMocks(); });

//   /**
//    * UT_BE_01
//    * Mục tiêu  : Trả danh sách editions; normalize BigInt fileSizeBytes → string
//    * Input     : ?search=978&fileFormat=pdf&limit=10&page=1
//    * Expected  : HTTP 200, editions[0].fileSizeBytes = '512000' (string, không phải số)
//    *             pagination.total = 1
//    * CheckDB   : findManyArgs.where.fileFormat = 'PDF' (uppercase)
//    *             findManyArgs.where.OR defined
//    * Note      : BigInt không thể JSON.stringify trực tiếp → phải convert thành string
//    */
//   it('UT_BE_01 – trả danh sách editions; normalize BigInt fileSizeBytes → string', async () => {
//     (prisma.bookEdition.findMany as jest.Mock).mockResolvedValue([mockEdition]);
//     (prisma.bookEdition.count   as jest.Mock).mockResolvedValue(1);

//     const response = await GET(makeGetRequest(
//       'http://localhost:3000/api/book-editions?search=978&fileFormat=pdf&limit=10&page=1'
//     ));
//     const data = await response.json();

//     // Assert HTTP 200
//     expect(response.status).toBe(200);
//     expect(data.success).toBe(true);
//     expect(data.data.editions).toHaveLength(1);

//     // fileSizeBytes phải là string '512000', không phải BigInt
//     expect(data.data.editions[0].fileSizeBytes).toBe('512000');
//     expect(typeof data.data.editions[0].fileSizeBytes).toBe('string');

//     // Related data được include
//     expect(data.data.editions[0].book.title).toBe('Clean Code');
//     expect(data.data.pagination.total).toBe(1);

//     // CheckDB: fileFormat được uppercase hóa khi query
//     const findManyArgs = (prisma.bookEdition.findMany as jest.Mock).mock.calls[0][0];
//     expect(findManyArgs.where.fileFormat).toBe('PDF');
//     expect(findManyArgs.where.OR).toBeDefined();
//   });

//   /**
//    * UT_BE_02
//    * Mục tiêu  : Multi-filter: format, fileFormat, drmType, status, search numeric by id
//    * Input     : ?format=audio&fileFormat=audio_mp3&drmType=watermark&status=PENDING&search=5
//    * Expected  : HTTP 200, editions[0].format = 'AUDIO'
//    * CheckDB   : where.format='AUDIO', where.fileFormat='AUDIO_MP3'
//    *             where.drmType='WATERMARK', where.status={contains:'PENDING'}
//    *             where.OR defined (numeric search by id=5)
//    */
//   it('UT_BE_02 – multi-filter: format, fileFormat, drmType, status, search numeric', async () => {
//     const audioEdition = {
//       ...mockEdition,
//       id: 5, format: 'AUDIO', fileFormat: 'AUDIO_MP3',
//       fileSizeBytes: 204800n, drmType: 'WATERMARK', status: 'PENDING',
//       book: { id: 2, title: 'Clean Architecture' },
//     };
//     (prisma.bookEdition.findMany as jest.Mock).mockResolvedValue([audioEdition]);
//     (prisma.bookEdition.count   as jest.Mock).mockResolvedValue(1);

//     const response = await GET(makeGetRequest(
//       'http://localhost:3000/api/book-editions' +
//       '?format=audio&fileFormat=audio_mp3&drmType=watermark&status=PENDING&search=5&page=1&limit=5'
//     ));
//     const data = await response.json();

//     expect(response.status).toBe(200);
//     expect(data.data.editions[0].format).toBe('AUDIO');
//     expect(data.data.pagination.page).toBe(1);

//     // CheckDB: tất cả filter được apply đúng
//     const findManyArgs = (prisma.bookEdition.findMany as jest.Mock).mock.calls[0][0];
//     expect(findManyArgs.where.format).toBe('AUDIO');
//     expect(findManyArgs.where.fileFormat).toBe('AUDIO_MP3');
//     expect(findManyArgs.where.drmType).toBe('WATERMARK');
//     expect(findManyArgs.where.status).toEqual({ contains: 'PENDING' });
//     expect(findManyArgs.where.OR).toBeDefined();  // numeric search by id
//   });

//   /**
//    * UT_BE_05
//    * Mục tiêu  : Trả mảng rỗng khi không có editions nào
//    * Expected  : HTTP 200, editions = [], pagination.total = 0
//    */
//   it('UT_BE_05 – trả mảng rỗng khi không có editions nào', async () => {
//     (prisma.bookEdition.findMany as jest.Mock).mockResolvedValue([]);
//     (prisma.bookEdition.count   as jest.Mock).mockResolvedValue(0);

//     const response = await GET(makeGetRequest('http://localhost:3000/api/book-editions'));
//     const data = await response.json();

//     expect(response.status).toBe(200);
//     expect(data.data.editions).toEqual([]);
//     expect(data.data.pagination.total).toBe(0);
//   });

//   /**
//    * UT_BE_06
//    * Mục tiêu  : Pagination mặc định page=1, limit=10 khi không truyền params
//    * CheckDB   : findManyArgs.skip=0, take=10
//    */
//   it('UT_BE_06 – pagination mặc định page=1, limit=10', async () => {
//     (prisma.bookEdition.findMany as jest.Mock).mockResolvedValue([]);
//     (prisma.bookEdition.count   as jest.Mock).mockResolvedValue(0);

//     await GET(makeGetRequest('http://localhost:3000/api/book-editions'));

//     const findManyArgs = (prisma.bookEdition.findMany as jest.Mock).mock.calls[0][0];
//     expect(findManyArgs.skip).toBe(0);
//     expect(findManyArgs.take).toBe(10);
//   });

//   /**
//    * UT_BE_07
//    * Mục tiêu  : Luôn filter soft-deleted (isDeleted=false)
//    * CheckDB   : findManyArgs.where.isDeleted = false luôn luôn
//    */
//   it('UT_BE_07 – luôn filter soft-deleted records (isDeleted=false)', async () => {
//     (prisma.bookEdition.findMany as jest.Mock).mockResolvedValue([]);
//     (prisma.bookEdition.count   as jest.Mock).mockResolvedValue(0);

//     await GET(makeGetRequest('http://localhost:3000/api/book-editions'));

//     const findManyArgs = (prisma.bookEdition.findMany as jest.Mock).mock.calls[0][0];
//     expect(findManyArgs.where.isDeleted).toBe(false);
//   });

//   /**
//    * UT_BE_08
//    * Mục tiêu  : Include related book data trong query
//    * CheckDB   : include.book defined (để trả book.title trong response)
//    */
//   it('UT_BE_08 – include related book data trong query', async () => {
//     (prisma.bookEdition.findMany as jest.Mock).mockResolvedValue([]);
//     (prisma.bookEdition.count   as jest.Mock).mockResolvedValue(0);

//     await GET(makeGetRequest('http://localhost:3000/api/book-editions'));

//     const findManyArgs = (prisma.bookEdition.findMany as jest.Mock).mock.calls[0][0];
//     expect(findManyArgs.include).toBeDefined();
//     expect(findManyArgs.include.book).toBeDefined();
//   });
// });

// // ════════════════════════════════════════════════════════════════════════════
// // POST /api/book-editions – UT_BE_03, UT_BE_04, UT_BE_09 → UT_BE_11
// // ════════════════════════════════════════════════════════════════════════════
// describe('POST /api/book-editions – createBookEdition', () => {

//   beforeEach(() => { jest.clearAllMocks(); });

//   /**
//    * UT_BE_03
//    * Mục tiêu  : Tạo edition thành công với multipart/form-data
//    * Input     : FormData: { bookId:'1', format:'EBOOK', isbn13:'...', fileFormat:'PDF',
//    *                         drmType:'NONE', status:'ACTIVE', file: book-file.pdf }
//    * Expected  : HTTP 201, data.fileSizeBytes = '1024' (string)
//    *             data.storageUrl chứa '/api/files/uploads/ebooks/'
//    * CheckDB   : edition.create.calls[0][0].data.fileFormat = 'PDF'
//    * FileUtils : writeFileToSystem gọi 1 lần
//    * Rollback  : Không cần – mock
//    */
//   it('UT_BE_03 – tạo edition thành công với multipart/form-data', async () => {
//     (prisma.book.findFirst as jest.Mock).mockResolvedValue({ id: 1 });
//     (FileUtils.writeFileToSystem as jest.Mock).mockResolvedValue({ success: true, message: 'ok' });
//     (prisma.bookEdition.create as jest.Mock).mockResolvedValue({
//       id:             10,
//       bookId:         1,
//       format:         'EBOOK',
//       isbn13:         '9780134685991',
//       fileFormat:     'PDF',
//       fileSizeBytes:  1024n,    // BigInt
//       checksumSha256: 'checksum-abc',
//       storageUrl:     '/api/files/uploads/ebooks/book-1-edition-book-file-123456.pdf',
//       drmType:        'NONE',
//       status:         'ACTIVE',
//       isDeleted:      false,
//       createdAt:      new Date('2024-06-20T00:00:00.000Z'),
//       updatedAt:      new Date('2024-06-20T00:00:00.000Z'),
//     });

//     const fakeFile = {
//       name:        'book-file.pdf',
//       size:        1024,
//       arrayBuffer: async () => Buffer.from('dummy pdf content').buffer,
//     };

//     const request = makeMultipartRequest({
//       bookId:     '1',
//       format:     'EBOOK',
//       isbn13:     '9780134685991',
//       fileFormat: 'PDF',
//       drmType:    'NONE',
//       status:     'ACTIVE',
//       file:       fakeFile,
//     });

//     const response = await POST(request as any);
//     const data = await response.json();

//     // Assert HTTP 201
//     expect(response.status).toBe(201);
//     expect(data.success).toBe(true);

//     // fileSizeBytes phải là string '1024'
//     expect(data.data.fileSizeBytes).toBe('1024');
//     expect(typeof data.data.fileSizeBytes).toBe('string');

//     // storageUrl đúng path
//     expect(data.data.storageUrl).toContain('/api/files/uploads/ebooks/');

//     // CheckDB: create gọi với đúng fileFormat
//     expect((prisma.bookEdition.create as jest.Mock).mock.calls.length).toBe(1);
//     const createArgs = (prisma.bookEdition.create as jest.Mock).mock.calls[0][0];
//     expect(createArgs.data.fileFormat).toBe('PDF');
//     expect(createArgs.data.bookId).toBe(1);

//     // FileUtils: writeFileToSystem gọi 1 lần
//     expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(1);
//   });

//   /**
//    * UT_BE_04
//    * Mục tiêu  : Từ chối file type không hợp lệ (.txt) khi upload ebook
//    * Input     : FormData: { bookId:'1', format:'EBOOK', file: book-file.txt }
//    * Expected  : HTTP 400, success = false, error chứa 'Invalid file type'
//    * CheckDB   : edition.create.calls.length === 0 ✓
//    * FileUtils : writeFileToSystem KHÔNG được gọi
//    */
//   it('UT_BE_04 – từ chối file type không hợp lệ (.txt) khi upload ebook', async () => {
//     (prisma.book.findFirst as jest.Mock).mockResolvedValue({ id: 1 });

//     const fakeFile = {
//       name:        'book-file.txt',
//       size:        1024,
//       arrayBuffer: async () => Buffer.from('text content').buffer,
//     };

//     const request = makeMultipartRequest({
//       bookId:     '1',
//       format:     'EBOOK',
//       isbn13:     '9780134685991',
//       fileFormat: 'PDF',
//       drmType:    'NONE',
//       status:     'ACTIVE',
//       file:       fakeFile,
//     });

//     const response = await POST(request as any);
//     const data = await response.json();

//     // Assert HTTP 400
//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect(data.error).toContain('Invalid file type');

//     // CheckDB: create KHÔNG được gọi
//     expect((prisma.bookEdition.create as jest.Mock).mock.calls.length).toBe(0);

//     // FileUtils KHÔNG được gọi
//     expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BE_09
//    * Mục tiêu  : Từ chối khi thiếu bookId (required field)
//    * Input     : FormData không có bookId
//    * Expected  : HTTP 400, success = false
//    * CheckDB   : book.findFirst KHÔNG được gọi, edition.create KHÔNG được gọi
//    */
//   it('UT_BE_09 – từ chối khi thiếu bookId (required)', async () => {
//     const fakeFile = {
//       name:        'book-file.pdf',
//       size:        1024,
//       arrayBuffer: async () => Buffer.from('pdf').buffer,
//     };

//     const request = makeMultipartRequest({
//       // bookId bị thiếu
//       format:     'EBOOK',
//       fileFormat: 'PDF',
//       file:       fakeFile,
//     });

//     const response = await POST(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);

//     // CheckDB: create KHÔNG được gọi
//     expect((prisma.bookEdition.create as jest.Mock).mock.calls.length).toBe(0);
//     expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BE_10
//    * Mục tiêu  : Từ chối khi sách không tồn tại (bookId=999)
//    * Input     : FormData: { bookId:'999', ... }, book.findFirst → null
//    * Expected  : HTTP 404, success = false
//    * CheckDB   : book.findFirst → null → NotFoundError
//    *             edition.create.calls.length === 0
//    */
//   it('UT_BE_10 – từ chối khi sách không tồn tại (bookId=999)', async () => {
//     (prisma.book.findFirst as jest.Mock).mockResolvedValue(null);   // sách không tồn tại

//     const fakeFile = {
//       name:        'book-file.pdf',
//       size:        1024,
//       arrayBuffer: async () => Buffer.from('pdf').buffer,
//     };

//     const request = makeMultipartRequest({
//       bookId:     '999',
//       format:     'EBOOK',
//       fileFormat: 'PDF',
//       drmType:    'NONE',
//       status:     'ACTIVE',
//       file:       fakeFile,
//     });

//     const response = await POST(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(404);
//     expect(data.success).toBe(false);

//     // CheckDB: edition.create KHÔNG được gọi
//     expect((prisma.bookEdition.create as jest.Mock).mock.calls.length).toBe(0);
//     expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(0);
//   });

//   /**
//    * UT_BE_11
//    * Mục tiêu  : Từ chối khi không có file upload
//    * Input     : FormData: { bookId:'1', format:'EBOOK' } ← thiếu file
//    * Expected  : HTTP 400, success = false
//    * CheckDB   : edition.create KHÔNG được gọi
//    */
//   it('UT_BE_11 – từ chối khi không có file upload', async () => {
//     (prisma.book.findFirst as jest.Mock).mockResolvedValue({ id: 1 });

//     const request = makeMultipartRequest({
//       bookId:     '1',
//       format:     'EBOOK',
//       fileFormat: 'PDF',
//       drmType:    'NONE',
//       status:     'ACTIVE',
//       // file bị thiếu
//     });

//     const response = await POST(request as any);
//     const data = await response.json();

//     expect(response.status).toBe(400);
//     expect(data.success).toBe(false);
//     expect((prisma.bookEdition.create as jest.Mock).mock.calls.length).toBe(0);
//   });
// });

import { NextRequest } from 'next/server';

// ─── Mock external dependencies ───────────────────────────────────────────────

jest.mock('@/lib/prisma', () => ({
  prisma: {
    bookEdition: {
      findMany: jest.fn(),
      count:    jest.fn(),
      create:   jest.fn(),
    },
    book: {
      findFirst: jest.fn(),
    },
  },
}));

jest.mock('@/lib/server-utils', () => ({
  FileUtils: {
    writeFileToSystem: jest.fn(),
  },
}));

jest.mock('@/middleware/auth.middleware', () => ({
  requireLibrarian: (handler: Function) => handler,
}));

// ─── Import sau mock ──────────────────────────────────────────────────────────

import { GET, POST } from '@/app/api/book-editions/route';
import { prisma } from '@/lib/prisma';
import { FileUtils } from '@/lib/server-utils';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeGetRequest(url: string): NextRequest {
  return new NextRequest(url);
}

function makeMultipartRequest(fields: Record<string, unknown>): any {
  return {
    headers: {
      get: (name: string) =>
        name.toLowerCase() === 'content-type'
          ? 'multipart/form-data; boundary=----WebKitFormBoundary'
          : null,
    },
    formData: async () => ({
      get: (name: string) => fields[name] ?? null,
    }),
  };
}

// ─── Fixture ──────────────────────────────────────────────────────────────────

const mockEdition = {
  id:             1,
  bookId:         1,
  format:         'EBOOK',
  isbn13:         '9780134685991',
  fileFormat:     'PDF',
  fileSizeBytes:  512000n,
  checksumSha256: 'abc123',
  storageUrl:     'https://example.com/book.pdf',
  drmType:        'NONE',
  status:         'ACTIVE',
  isDeleted:      false,
  createdAt:      new Date('2024-05-20T00:00:00.000Z'),
  updatedAt:      new Date('2024-05-20T00:00:00.000Z'),
  book:           { id: 1, title: 'Clean Code' },
};

// ════════════════════════════════════════════════════════════════════════════
// GET /api/book-editions
// ════════════════════════════════════════════════════════════════════════════
describe('GET /api/book-editions – listBookEditions', () => {

  beforeEach(() => { jest.clearAllMocks(); });

  it('UT_BE_01 – trả danh sách editions; normalize BigInt fileSizeBytes → string', async () => {
    (prisma.bookEdition.findMany as jest.Mock).mockResolvedValue([mockEdition]);
    (prisma.bookEdition.count   as jest.Mock).mockResolvedValue(1);

    const response = await GET(makeGetRequest(
      'http://localhost:3000/api/book-editions?search=978&fileFormat=pdf&limit=10&page=1'
    ));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.editions).toHaveLength(1);
    expect(data.data.editions[0].fileSizeBytes).toBe('512000');
    expect(typeof data.data.editions[0].fileSizeBytes).toBe('string');
    expect(data.data.editions[0].book.title).toBe('Clean Code');
    expect(data.data.pagination.total).toBe(1);

    const findManyArgs = (prisma.bookEdition.findMany as jest.Mock).mock.calls[0][0];
    expect(findManyArgs.where.fileFormat).toBe('PDF');
    expect(findManyArgs.where.OR).toBeDefined();
  });

  it('UT_BE_02 – multi-filter: format, fileFormat, drmType, status, search numeric', async () => {
    const audioEdition = {
      ...mockEdition,
      id: 5, format: 'AUDIO', fileFormat: 'AUDIO_MP3',
      fileSizeBytes: 204800n, drmType: 'WATERMARK', status: 'PENDING',
      book: { id: 2, title: 'Clean Architecture' },
    };
    (prisma.bookEdition.findMany as jest.Mock).mockResolvedValue([audioEdition]);
    (prisma.bookEdition.count   as jest.Mock).mockResolvedValue(1);

    const response = await GET(makeGetRequest(
      'http://localhost:3000/api/book-editions' +
      '?format=audio&fileFormat=audio_mp3&drmType=watermark&status=PENDING&search=5&page=1&limit=5'
    ));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.editions[0].format).toBe('AUDIO');
    expect(data.data.pagination.page).toBe(1);

    const findManyArgs = (prisma.bookEdition.findMany as jest.Mock).mock.calls[0][0];
    expect(findManyArgs.where.format).toBe('AUDIO');
    expect(findManyArgs.where.fileFormat).toBe('AUDIO_MP3');
    expect(findManyArgs.where.drmType).toBe('WATERMARK');
    expect(findManyArgs.where.status).toEqual({ contains: 'PENDING' });
    expect(findManyArgs.where.OR).toBeDefined();
  });

  it('UT_BE_05 – trả mảng rỗng khi không có editions nào', async () => {
    (prisma.bookEdition.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.bookEdition.count   as jest.Mock).mockResolvedValue(0);

    const response = await GET(makeGetRequest('http://localhost:3000/api/book-editions'));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.editions).toEqual([]);
    expect(data.data.pagination.total).toBe(0);
  });

  it('UT_BE_06 – pagination mặc định page=1, limit=10', async () => {
    (prisma.bookEdition.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.bookEdition.count   as jest.Mock).mockResolvedValue(0);

    await GET(makeGetRequest('http://localhost:3000/api/book-editions'));

    const findManyArgs = (prisma.bookEdition.findMany as jest.Mock).mock.calls[0][0];
    expect(findManyArgs.skip).toBe(0);
    expect(findManyArgs.take).toBe(10);
  });

  it('UT_BE_07 – luôn filter soft-deleted records (isDeleted=false)', async () => {
    (prisma.bookEdition.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.bookEdition.count   as jest.Mock).mockResolvedValue(0);

    await GET(makeGetRequest('http://localhost:3000/api/book-editions'));

    const findManyArgs = (prisma.bookEdition.findMany as jest.Mock).mock.calls[0][0];
    expect(findManyArgs.where.isDeleted).toBe(false);
  });

  /**
   * UT_BE_08
   * Route dùng `select` (nested book: { select: {...} }), không dùng `include`.
   * → Kiểm tra select.book.select tồn tại thay vì include.book
   */
  it('UT_BE_08 – include related book data trong query', async () => {
    (prisma.bookEdition.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.bookEdition.count   as jest.Mock).mockResolvedValue(0);

    await GET(makeGetRequest('http://localhost:3000/api/book-editions'));

    const findManyArgs = (prisma.bookEdition.findMany as jest.Mock).mock.calls[0][0];
    // Route dùng select thay vì include
    expect(findManyArgs.select).toBeDefined();
    expect(findManyArgs.select.book).toBeDefined();
    expect(findManyArgs.select.book.select).toBeDefined();
    expect(findManyArgs.select.book.select.id).toBe(true);
    expect(findManyArgs.select.book.select.title).toBe(true);
  });
});

// ════════════════════════════════════════════════════════════════════════════
// POST /api/book-editions
// ════════════════════════════════════════════════════════════════════════════
describe('POST /api/book-editions – createBookEdition', () => {

  beforeEach(() => { jest.clearAllMocks(); });

  it('UT_BE_03 – tạo edition thành công với multipart/form-data', async () => {
    (prisma.book.findFirst as jest.Mock).mockResolvedValue({ id: 1 });
    (FileUtils.writeFileToSystem as jest.Mock).mockResolvedValue({ success: true, message: 'ok' });
    (prisma.bookEdition.create as jest.Mock).mockResolvedValue({
      id:             10,
      bookId:         1,
      format:         'EBOOK',
      isbn13:         '9780134685991',
      fileFormat:     'PDF',
      fileSizeBytes:  1024n,
      checksumSha256: 'checksum-abc',
      storageUrl:     '/api/files/uploads/ebooks/book-1-edition-book-file-123456.pdf',
      drmType:        'NONE',
      status:         'ACTIVE',
      isDeleted:      false,
      createdAt:      new Date('2024-06-20T00:00:00.000Z'),
      updatedAt:      new Date('2024-06-20T00:00:00.000Z'),
    });

    const fakeFile = {
      name:        'book-file.pdf',
      size:        1024,
      arrayBuffer: async () => Buffer.from('dummy pdf content').buffer,
    };

    const request = makeMultipartRequest({
      bookId: '1', format: 'EBOOK', isbn13: '9780134685991',
      fileFormat: 'PDF', drmType: 'NONE', status: 'ACTIVE', file: fakeFile,
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.fileSizeBytes).toBe('1024');
    expect(typeof data.data.fileSizeBytes).toBe('string');
    expect(data.data.storageUrl).toContain('/api/files/uploads/ebooks/');

    expect((prisma.bookEdition.create as jest.Mock).mock.calls.length).toBe(1);
    const createArgs = (prisma.bookEdition.create as jest.Mock).mock.calls[0][0];
    expect(createArgs.data.fileFormat).toBe('PDF');
    expect(createArgs.data.bookId).toBe(1);
    expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(1);
  });

  it('UT_BE_04 – từ chối file type không hợp lệ (.txt) khi upload ebook', async () => {
    (prisma.book.findFirst as jest.Mock).mockResolvedValue({ id: 1 });

    const fakeFile = {
      name: 'book-file.txt', size: 1024,
      arrayBuffer: async () => Buffer.from('text content').buffer,
    };

    const request = makeMultipartRequest({
      bookId: '1', format: 'EBOOK', isbn13: '9780134685991',
      fileFormat: 'PDF', drmType: 'NONE', status: 'ACTIVE', file: fakeFile,
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain('Invalid file type');
    expect((prisma.bookEdition.create as jest.Mock).mock.calls.length).toBe(0);
    expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(0);
  });

  it('UT_BE_09 – từ chối khi thiếu bookId (required)', async () => {
    const fakeFile = {
      name: 'book-file.pdf', size: 1024,
      arrayBuffer: async () => Buffer.from('pdf').buffer,
    };

    const request = makeMultipartRequest({
      // bookId bị thiếu
      format: 'EBOOK', fileFormat: 'PDF', file: fakeFile,
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect((prisma.bookEdition.create as jest.Mock).mock.calls.length).toBe(0);
    expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(0);
  });

  /**
   * UT_BE_10
   * Route cần throw NotFoundError (404) khi book không tồn tại.
   * (Đã fix route: ValidationError → NotFoundError)
   */
  it('UT_BE_10 – từ chối khi sách không tồn tại (bookId=999)', async () => {
    (prisma.book.findFirst as jest.Mock).mockResolvedValue(null);

    const fakeFile = {
      name: 'book-file.pdf', size: 1024,
      arrayBuffer: async () => Buffer.from('pdf').buffer,
    };

    const request = makeMultipartRequest({
      bookId: '999', format: 'EBOOK', fileFormat: 'PDF',
      drmType: 'NONE', status: 'ACTIVE', file: fakeFile,
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect((prisma.bookEdition.create as jest.Mock).mock.calls.length).toBe(0);
    expect((FileUtils.writeFileToSystem as jest.Mock).mock.calls.length).toBe(0);
  });

  it('UT_BE_11 – từ chối khi không có file upload', async () => {
    (prisma.book.findFirst as jest.Mock).mockResolvedValue({ id: 1 });

    const request = makeMultipartRequest({
      bookId: '1', format: 'EBOOK', fileFormat: 'PDF',
      drmType: 'NONE', status: 'ACTIVE',
      // file bị thiếu
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect((prisma.bookEdition.create as jest.Mock).mock.calls.length).toBe(0);
  });
});