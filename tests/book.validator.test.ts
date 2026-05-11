// /**
//  * Unit Test File: book.validator.test.ts
//  * Scope: src/lib/validators/book.ts → validateCreateBook()
//  *        src/lib/validators/book-item.ts → validateCreateBookItem()
//  *        src/lib/validators/category.ts → validateCreateCategory()
//  * Framework: Jest v29 + ts-jest
//  * CheckDB: Không áp dụng – các hàm này là pure validation, không truy cập DB.
//  * Rollback: Không cần – không có side effects.
//  */

// // ─── Import validators ───────────────────────────────────────────────────────
// import { validateCreateBook, CreateBookFormState }         from '@/lib/validators/book';
// import { validateCreateBookItem, CreateBookItemFormState } from '@/lib/validators/book-item';
// import { validateCreateCategory, CreateCategoryFormState } from '@/lib/validators/category';

// // ─── Helper: tạo form sách hợp lệ mặc định ───────────────────────────────────
// const validBookForm = (): CreateBookFormState => ({
//   authorId:      '1',
//   title:         'Clean Code',
//   isbn:          '978-0-13-468599-1',
//   publishYear:   '2008',
//   publisher:     'Prentice Hall',
//   pageCount:     '464',
//   price:         '350000',
//   edition:       '1st',
//   description:   'A handbook of agile software craftsmanship.',
//   coverImageUrl: '',
//   categories:    [],
//   isDeleted:     false,
// });

// // ─── Helper: tạo form bản sao hợp lệ ─────────────────────────────────────────
// const validBookItemForm = (): CreateBookItemFormState => ({
//   bookId:          '1',
//   code:            'BK-001-01',
//   condition:       'NEW',
//   status:          'AVAILABLE',
//   acquisitionDate: '2024-01-15',
//   isDeleted:       false,
// });

// // ─── Helper: tạo form thể loại hợp lệ ────────────────────────────────────────
// const validCategoryForm = (): CreateCategoryFormState => ({
//   name:        'Fiction',
//   description: 'Fictional literature',
//   isDeleted:   false,
// });

// // ════════════════════════════════════════════════════════════════════════════
// // validateCreateBook() – UT_BK_01 đến UT_BK_08
// // ════════════════════════════════════════════════════════════════════════════
// describe('validateCreateBook()', () => {

//   /**
//    * UT_BK_01
//    * Mục tiêu: Bắt lỗi khi để trống Tiêu đề (trường bắt buộc)
//    */
//   it('UT_BK_01 – bắt lỗi khi title để trống', () => {
//     const form: CreateBookFormState = { ...validBookForm(), title: '' };
//     const { errors, firstError } = validateCreateBook(form);

//     expect(errors.title).toBe('Please enter Book Title');
//     expect(firstError).not.toBeNull();
//   });

//   /**
//    * UT_BK_02
//    * Mục tiêu: Bắt lỗi khi không chọn tác giả (authorId rỗng)
//    */
//   it('UT_BK_02 – bắt lỗi khi authorId rỗng', () => {
//     const form: CreateBookFormState = { ...validBookForm(), authorId: '' };
//     const { errors, firstError } = validateCreateBook(form);

//     expect(errors.authorId).toBe('Please select Author');
//     expect(firstError).not.toBeNull();
//   });

//   /**
//    * UT_BK_03
//    * Mục tiêu: Chấp nhận publishYear hợp lệ (số nguyên dương)
//    */
//   it('UT_BK_03 – chấp nhận publishYear là số nguyên hợp lệ', () => {
//     const form: CreateBookFormState = { ...validBookForm(), publishYear: '2023' };
//     const { errors } = validateCreateBook(form);

//     expect(errors.publishYear).toBeUndefined();
//   });

//   /**
//    * UT_BK_04
//    * Mục tiêu: Bắt lỗi publishYear là chuỗi chữ
//    */
//   it('UT_BK_04 – bắt lỗi publishYear là chuỗi chữ', () => {
//     const form: CreateBookFormState = { ...validBookForm(), publishYear: 'hai nghin' };
//     const { errors, firstError } = validateCreateBook(form);

//     expect(errors.publishYear).toBe('Publish Year must be a number');
//     expect(firstError).not.toBeNull();
//   });

//   /**
//    * UT_BK_05 – BUG DETECTED
//    * Mục tiêu: Phát hiện lỗi: publishYear âm (-2024) KHÔNG bị từ chối
//    * Kết quả mong đợi lý tưởng: báo lỗi "Publish Year must be positive"
//    * Kết quả thực tế: không có lỗi (BUG – regex /^[-+]?[0-9]+$/ cho phép số âm)
//    *
//    * NOTE: Test này được viết để DOCUMENT BUG, nên assert kết quả THỰC TẾ (FAIL theo yêu cầu lý tưởng).
//    * Khi bug được fix, test này cần cập nhật thành expect(errors.publishYear).toBeDefined().
//    */
//   it('UT_BK_05 – [BUG] publishYear âm không bị từ chối (cần fix)', () => {
//     const form: CreateBookFormState = { ...validBookForm(), publishYear: '-2024' };
//     const { errors } = validateCreateBook(form);

//     // Hành vi THỰC TẾ hiện tại: validator cho phép số âm → không lỗi
//     // Đây là BUG vì năm xuất bản không thể âm
//     expect(errors.publishYear).toBeUndefined(); // Documenting current buggy behavior

//     // Khi fix xong, uncomment dòng dưới và xóa dòng trên:
//     // expect(errors.publishYear).toBeDefined(); // Expected behavior after fix
//   });

//   /**
//    * UT_BK_06
//    * Mục tiêu: publishYear để trống → không lỗi (trường tùy chọn)
//    */
//   it('UT_BK_06 – publishYear để trống không báo lỗi (trường tùy chọn)', () => {
//     const form: CreateBookFormState = { ...validBookForm(), publishYear: '' };
//     const { errors } = validateCreateBook(form);

//     // numeric() trả về null nếu giá trị trống → không lỗi
//     expect(errors.publishYear).toBeUndefined();
//   });

//   /**
//    * UT_BK_07
//    * Mục tiêu: Bắt lỗi price là chuỗi chữ
//    */
//   it('UT_BK_07 – bắt lỗi price là chuỗi chữ', () => {
//     const form: CreateBookFormState = { ...validBookForm(), price: 'một trăm nghìn' };
//     const { errors } = validateCreateBook(form);

//     expect(errors.price).toBe('Price must be a number');
//   });

//   /**
//    * UT_BK_08
//    * Mục tiêu: pageCount là số thập phân → bị từ chối (regex không match)
//    */
//   it('UT_BK_08 – bắt lỗi pageCount là số thập phân', () => {
//     // '3.5' không khớp /^[-+]?[0-9]+$/ nên bị từ chối
//     const form: CreateBookFormState = { ...validBookForm(), pageCount: '3.5' };
//     const { errors } = validateCreateBook(form);

//     expect(errors.pageCount).toBe('Page Count must be a number');
//   });

//   /**
//    * Test bổ sung: Form hoàn toàn hợp lệ → không có lỗi nào
//    */
//   it('UT_BK_00 – form hợp lệ hoàn toàn không có lỗi', () => {
//     const { errors, firstError } = validateCreateBook(validBookForm());

//     expect(errors).toEqual({});
//     expect(firstError).toBeNull();
//   });
// });

// // ════════════════════════════════════════════════════════════════════════════
// // validateCreateBookItem() – UT_BK_09 đến UT_BK_11
// // ════════════════════════════════════════════════════════════════════════════
// describe('validateCreateBookItem()', () => {

//   /**
//    * UT_BK_09
//    * Mục tiêu: Bắt lỗi bỏ trống mã bản sao (code)
//    */
//   it('UT_BK_09 – bắt lỗi khi code (mã bản sao) để trống', () => {
//     const form: CreateBookItemFormState = { ...validBookItemForm(), code: '' };
//     const { errors, firstError } = validateCreateBookItem(form);

//     expect(errors.code).toBe('Please enter Book Copy Code');
//     expect(firstError).not.toBeNull();
//   });

//   /**
//    * UT_BK_10
//    * Mục tiêu: Bắt lỗi không chọn sách (bookId rỗng)
//    */
//   it('UT_BK_10 – bắt lỗi khi bookId không được chọn', () => {
//     const form: CreateBookItemFormState = { ...validBookItemForm(), bookId: '' };
//     const { errors, firstError } = validateCreateBookItem(form);

//     expect(errors.bookId).toBe('Please select Book');
//     expect(firstError).not.toBeNull();
//   });

//   /**
//    * UT_BK_11
//    * Mục tiêu: Validate hợp lệ – tất cả trường đúng → không lỗi
//    */
//   it('UT_BK_11 – form bản sao hợp lệ không có lỗi', () => {
//     const { errors, firstError } = validateCreateBookItem(validBookItemForm());

//     expect(errors).toEqual({});
//     expect(firstError).toBeNull();
//   });
// });

// // ════════════════════════════════════════════════════════════════════════════
// // validateCreateCategory() – UT_BK_12 đến UT_BK_16
// // ════════════════════════════════════════════════════════════════════════════
// describe('validateCreateCategory()', () => {

//   /**
//    * UT_BK_12
//    * Mục tiêu: Bắt lỗi tên thể loại để trống
//    */
//   it('UT_BK_12 – bắt lỗi khi tên thể loại để trống', () => {
//     const form: CreateCategoryFormState = { ...validCategoryForm(), name: '' };
//     const { errors, firstError } = validateCreateCategory(form);

//     expect(errors.name).toBe('Category name is required');
//     expect(firstError).not.toBeNull();
//   });

//   /**
//    * UT_BK_13
//    * Mục tiêu: Bắt lỗi tên thể loại < 2 ký tự sau trim
//    */
//   it('UT_BK_13 – bắt lỗi khi tên thể loại < 2 ký tự (sau trim)', () => {
//     // 'A' → trim().length = 1 < 2
//     const form: CreateCategoryFormState = { ...validCategoryForm(), name: 'A' };
//     const { errors } = validateCreateCategory(form);

//     expect(errors.name).toBe('Category name must be at least 2 characters');
//   });

//   /**
//    * UT_BK_14
//    * Mục tiêu: Bắt lỗi tên thể loại > 100 ký tự
//    */
//   it('UT_BK_14 – bắt lỗi khi tên thể loại vượt 100 ký tự', () => {
//     const longName = 'A'.repeat(101);
//     const form: CreateCategoryFormState = { ...validCategoryForm(), name: longName };
//     const { errors } = validateCreateCategory(form);

//     expect(errors.name).toBe('Category name must be less than 100 characters');
//   });

//   /**
//    * UT_BK_15
//    * Mục tiêu: Bắt lỗi description > 200 ký tự
//    */
//   it('UT_BK_15 – bắt lỗi khi description vượt 200 ký tự', () => {
//     const longDesc = 'x'.repeat(201);
//     const form: CreateCategoryFormState = { ...validCategoryForm(), description: longDesc };
//     const { errors } = validateCreateCategory(form);

//     expect(errors.description).toBe('Description must be less than 200 characters');
//   });

//   /**
//    * UT_BK_16
//    * Mục tiêu: Chấp nhận tên 2 ký tự (biên dưới – boundary value)
//    */
//   it('UT_BK_16 – chấp nhận tên đúng 2 ký tự (biên dưới)', () => {
//     const form: CreateCategoryFormState = { ...validCategoryForm(), name: 'IT' };
//     const { errors, firstError } = validateCreateCategory(form);

//     // Boundary: length = 2 → không lỗi
//     expect(errors.name).toBeUndefined();
//     expect(firstError).toBeNull();
//   });

//   /**
//    * Test bổ sung: tên 100 ký tự đúng (biên trên)
//    */
//   it('UT_BK_EX1 – chấp nhận tên đúng 100 ký tự (biên trên)', () => {
//     const exactName = 'B'.repeat(100);
//     const form: CreateCategoryFormState = { ...validCategoryForm(), name: exactName };
//     const { errors } = validateCreateCategory(form);

//     expect(errors.name).toBeUndefined();
//   });

//   /**
//    * Test bổ sung: description = 200 ký tự đúng (biên trên)
//    */
//   it('UT_BK_EX2 – chấp nhận description đúng 200 ký tự (biên trên)', () => {
//     const exactDesc = 'y'.repeat(200);
//     const form: CreateCategoryFormState = { ...validCategoryForm(), description: exactDesc };
//     const { errors } = validateCreateCategory(form);

//     expect(errors.description).toBeUndefined();
//   });
// });


/**
 * Unit Test File : book_validator_test.ts
 * Scope          : src/lib/validators/book.ts      → validateCreateBook()
 *                  src/lib/validators/book-item.ts → validateCreateBookItem()
 *                  src/lib/validators/category.ts  → validateCreateCategory()
 * Framework      : Jest v29 + ts-jest
 * CheckDB        : Không áp dụng – pure validation functions, không truy cập DB.
 * Rollback       : Không cần – không có side effects.
 *
 * Test Cases (khớp 1:1 với Excel sheet "U1. Validators"):
 *   validateCreateBook()     : UT_BK_00 → UT_BK_08  (bao gồm BUG UT_BK_05)
 *   validateCreateBookItem() : UT_BK_09 → UT_BK_11
 *   validateCreateCategory() : UT_BK_12 → UT_BK_16, UT_BK_EX1, UT_BK_EX2
 */

import { CreateBookFormState, validateCreateBook } from '@/lib/validators/book';
import { CreateBookItemFormState, validateCreateBookItem } from '@/lib/validators/book-item';
import { CreateCategoryFormState, validateCreateCategory } from '@/lib/validators/category';

// ─── Fixture helpers ──────────────────────────────────────────────────────────

const validBookForm = (): CreateBookFormState => ({
  authorId:      '1',
  title:         'Clean Code',
  isbn:          '978-0-13-468599-1',
  publishYear:   '2008',
  publisher:     'Prentice Hall',
  pageCount:     '464',
  price:         '350000',
  edition:       '1st',
  description:   'A handbook of agile software craftsmanship.',
  coverImageUrl: '',
  categories:    [],
  isDeleted:     false,
});

const validBookItemForm = (): CreateBookItemFormState => ({
  bookId:          '1',
  code:            'BK-001-01',
  condition:       'NEW',
  status:          'AVAILABLE',
  acquisitionDate: '2024-01-15',
  isDeleted:       false,
});

const validCategoryForm = (): CreateCategoryFormState => ({
  name:        'Fiction',
  description: 'Fictional literature',
  isDeleted:   false,
});

// ════════════════════════════════════════════════════════════════════════════
// validateCreateBook() – UT_BK_00 đến UT_BK_08
// ════════════════════════════════════════════════════════════════════════════
describe('validateCreateBook()', () => {

  /**
   * UT_BK_00
   * Mục tiêu  : Form hợp lệ hoàn toàn → errors = {}, firstError = null
   * Input     : validBookForm() đầy đủ
   * Expected  : errors = {}, firstError = null
   */
  it('UT_BK_00 – form hợp lệ hoàn toàn không có lỗi (happy path)', () => {
    const { errors, firstError } = validateCreateBook(validBookForm());

    expect(errors).toEqual({});
    expect(firstError).toBeNull();
  });

  /**
   * UT_BK_01
   * Mục tiêu  : Bắt lỗi khi title để trống (required field)
   * Input     : { ...validBookForm(), title: '' }
   * Expected  : errors.title = 'Please enter Book Title', firstError !== null
   */
  it('UT_BK_01 – bắt lỗi khi title để trống', () => {
    const form: CreateBookFormState = { ...validBookForm(), title: '' };
    const { errors, firstError } = validateCreateBook(form);

    expect(errors.title).toBe('Please enter Book Title');
    expect(firstError).not.toBeNull();
  });

  /**
   * UT_BK_02
   * Mục tiêu  : Bắt lỗi khi authorId rỗng (chưa chọn tác giả)
   * Input     : { ...validBookForm(), authorId: '' }
   * Expected  : errors.authorId = 'Please select Author', firstError !== null
   */
  it('UT_BK_02 – bắt lỗi khi authorId rỗng', () => {
    const form: CreateBookFormState = { ...validBookForm(), authorId: '' };
    const { errors, firstError } = validateCreateBook(form);

    expect(errors.authorId).toBe('Please select Author');
    expect(firstError).not.toBeNull();
  });

  /**
   * UT_BK_03
   * Mục tiêu  : Chấp nhận publishYear là số nguyên hợp lệ (optional field)
   * Input     : { ...validBookForm(), publishYear: '2023' }
   * Expected  : errors.publishYear = undefined, firstError = null
   */
  it('UT_BK_03 – chấp nhận publishYear là số nguyên hợp lệ', () => {
    const form: CreateBookFormState = { ...validBookForm(), publishYear: '2023' };
    const { errors, firstError } = validateCreateBook(form);

    expect(errors.publishYear).toBeUndefined();
    expect(firstError).toBeNull();
  });

  /**
   * UT_BK_04
   * Mục tiêu  : Bắt lỗi publishYear là chuỗi chữ
   * Input     : { ...validBookForm(), publishYear: 'hai nghin' }
   * Expected  : errors.publishYear = 'Publish Year must be a number'
   * Note      : numeric() dùng /^[-+]?[0-9]+$/ – không chấp nhận chữ
   */
  it('UT_BK_04 – bắt lỗi publishYear là chuỗi chữ', () => {
    const form: CreateBookFormState = { ...validBookForm(), publishYear: 'hai nghin' };
    const { errors, firstError } = validateCreateBook(form);

    expect(errors.publishYear).toBe('Publish Year must be a number');
    expect(firstError).not.toBeNull();
  });

  /**
   * UT_BK_05 – BUG DETECTED
   * Mục tiêu  : Document bug: publishYear âm (-2024) KHÔNG bị từ chối
   * Input     : { ...validBookForm(), publishYear: '-2024' }
   * Expected  : THỰC TẾ: errors.publishYear = undefined (BUG)
   *             MONG MUỐN: errors.publishYear = 'Publish Year must be positive'
   * Note      : regex /^[-+]?[0-9]+$/ chấp nhận số âm vì có nhóm [-+]?
   *             Fix: thêm validate phạm vi min=1800, max=currentYear
   *             Test này document hành vi THỰC TẾ → FAIL theo yêu cầu lý tưởng
   */
  it('UT_BK_05 – [BUG] publishYear âm (-2024) không bị từ chối', () => {
    const form: CreateBookFormState = { ...validBookForm(), publishYear: '-2024' };
    const { errors } = validateCreateBook(form);

    // Document hành vi THỰC TẾ (BUG): validator cho phép số âm
    expect(errors.publishYear).toBeUndefined(); // BUG: nên báo lỗi

    // Khi fix bug, uncomment dòng dưới và xóa dòng trên:
    // expect(errors.publishYear).toBeDefined();
    // expect(errors.publishYear).toContain('positive');
  });

  /**
   * UT_BK_06
   * Mục tiêu  : publishYear để trống → không lỗi (optional field)
   * Input     : { ...validBookForm(), publishYear: '' }
   * Expected  : errors.publishYear = undefined
   * Note      : numeric() trả null nếu value trống → không lỗi
   */
  it('UT_BK_06 – publishYear để trống không báo lỗi (optional field)', () => {
    const form: CreateBookFormState = { ...validBookForm(), publishYear: '' };
    const { errors } = validateCreateBook(form);

    expect(errors.publishYear).toBeUndefined();
  });

  /**
   * UT_BK_07
   * Mục tiêu  : Bắt lỗi price là chuỗi chữ
   * Input     : { ...validBookForm(), price: 'một trăm nghìn' }
   * Expected  : errors.price = 'Price must be a number'
   */
  it('UT_BK_07 – bắt lỗi price là chuỗi chữ', () => {
    const form: CreateBookFormState = { ...validBookForm(), price: 'một trăm nghìn' };
    const { errors } = validateCreateBook(form);

    expect(errors.price).toBe('Price must be a number');
  });

  /**
   * UT_BK_08
   * Mục tiêu  : pageCount là số thập phân → bị từ chối
   * Input     : { ...validBookForm(), pageCount: '3.5' }
   * Expected  : errors.pageCount = 'Page Count must be a number'
   * Note      : '3.5' không khớp /^[-+]?[0-9]+$/ (không chấp nhận float)
   */
  it('UT_BK_08 – bắt lỗi pageCount là số thập phân', () => {
    const form: CreateBookFormState = { ...validBookForm(), pageCount: '3.5' };
    const { errors } = validateCreateBook(form);

    expect(errors.pageCount).toBe('Page Count must be a number');
  });
});

// ════════════════════════════════════════════════════════════════════════════
// validateCreateBookItem() – UT_BK_09 đến UT_BK_11
// ════════════════════════════════════════════════════════════════════════════
describe('validateCreateBookItem()', () => {

  /**
   * UT_BK_09
   * Mục tiêu  : Bắt lỗi code (mã bản sao) để trống
   * Input     : { ...validBookItemForm(), code: '' }
   * Expected  : errors.code = 'Please enter Book Copy Code', firstError !== null
   */
  it('UT_BK_09 – bắt lỗi khi code (mã bản sao) để trống', () => {
    const form: CreateBookItemFormState = { ...validBookItemForm(), code: '' };
    const { errors, firstError } = validateCreateBookItem(form);

    expect(errors.code).toBe('Please enter Book Copy Code');
    expect(firstError).not.toBeNull();
  });

  /**
   * UT_BK_10
   * Mục tiêu  : Bắt lỗi bookId rỗng (chưa chọn sách)
   * Input     : { ...validBookItemForm(), bookId: '' }
   * Expected  : errors.bookId = 'Please select Book', firstError !== null
   */
  it('UT_BK_10 – bắt lỗi khi bookId chưa được chọn', () => {
    const form: CreateBookItemFormState = { ...validBookItemForm(), bookId: '' };
    const { errors, firstError } = validateCreateBookItem(form);

    expect(errors.bookId).toBe('Please select Book');
    expect(firstError).not.toBeNull();
  });

  /**
   * UT_BK_11
   * Mục tiêu  : Form bản sao hợp lệ – happy path
   * Input     : validBookItemForm() đầy đủ
   * Expected  : errors = {}, firstError = null
   */
  it('UT_BK_11 – form bản sao hợp lệ không có lỗi (happy path)', () => {
    const { errors, firstError } = validateCreateBookItem(validBookItemForm());

    expect(errors).toEqual({});
    expect(firstError).toBeNull();
  });
});

// ════════════════════════════════════════════════════════════════════════════
// validateCreateCategory() – UT_BK_12 đến UT_BK_16, UT_BK_EX1, UT_BK_EX2
// ════════════════════════════════════════════════════════════════════════════
describe('validateCreateCategory()', () => {

  /**
   * UT_BK_12
   * Mục tiêu  : Bắt lỗi tên thể loại để trống
   * Input     : { name: '', description: '', isDeleted: false }
   * Expected  : errors.name = 'Category name is required'
   */
  it('UT_BK_12 – bắt lỗi khi tên thể loại để trống', () => {
    const form: CreateCategoryFormState = { ...validCategoryForm(), name: '' };
    const { errors, firstError } = validateCreateCategory(form);

    expect(errors.name).toBe('Category name is required');
    expect(firstError).not.toBeNull();
  });

  /**
   * UT_BK_13
   * Mục tiêu  : Bắt lỗi tên thể loại < 2 ký tự sau trim
   * Input     : { name: 'A', ... } → trim().length = 1 < 2
   * Expected  : errors.name = 'Category name must be at least 2 characters'
   */
  it('UT_BK_13 – bắt lỗi khi tên thể loại < 2 ký tự (sau trim)', () => {
    const form: CreateCategoryFormState = { ...validCategoryForm(), name: 'A' };
    const { errors } = validateCreateCategory(form);

    expect(errors.name).toBe('Category name must be at least 2 characters');
  });

  /**
   * UT_BK_14
   * Mục tiêu  : Bắt lỗi tên thể loại > 100 ký tự
   * Input     : { name: 'A'.repeat(101), ... }
   * Expected  : errors.name = 'Category name must be less than 100 characters'
   */
  it('UT_BK_14 – bắt lỗi khi tên thể loại vượt 100 ký tự', () => {
    const form: CreateCategoryFormState = { ...validCategoryForm(), name: 'A'.repeat(101) };
    const { errors } = validateCreateCategory(form);

    expect(errors.name).toBe('Category name must be less than 100 characters');
  });

  /**
   * UT_BK_15
   * Mục tiêu  : Bắt lỗi description > 200 ký tự
   * Input     : { name: 'Fiction', description: 'x'.repeat(201), ... }
   * Expected  : errors.description = 'Description must be less than 200 characters'
   */
  it('UT_BK_15 – bắt lỗi khi description vượt 200 ký tự', () => {
    const form: CreateCategoryFormState = { ...validCategoryForm(), description: 'x'.repeat(201) };
    const { errors } = validateCreateCategory(form);

    expect(errors.description).toBe('Description must be less than 200 characters');
  });

  /**
   * UT_BK_16
   * Mục tiêu  : Chấp nhận tên đúng 2 ký tự (biên dưới – boundary value)
   * Input     : { name: 'IT', ... } → trim().length = 2 = min
   * Expected  : errors.name = undefined, firstError = null
   */
  it('UT_BK_16 – chấp nhận tên đúng 2 ký tự (boundary value biên dưới)', () => {
    const form: CreateCategoryFormState = { ...validCategoryForm(), name: 'IT' };
    const { errors, firstError } = validateCreateCategory(form);

    expect(errors.name).toBeUndefined();
    expect(firstError).toBeNull();
  });

  /**
   * UT_BK_EX1
   * Mục tiêu  : Chấp nhận tên đúng 100 ký tự (biên trên – boundary value)
   * Input     : { name: 'B'.repeat(100), ... } → length = 100 = max
   * Expected  : errors.name = undefined
   */
  it('UT_BK_EX1 – chấp nhận tên đúng 100 ký tự (boundary value biên trên)', () => {
    const form: CreateCategoryFormState = { ...validCategoryForm(), name: 'B'.repeat(100) };
    const { errors } = validateCreateCategory(form);

    expect(errors.name).toBeUndefined();
  });

  /**
   * UT_BK_EX2
   * Mục tiêu  : Chấp nhận description đúng 200 ký tự (biên trên – boundary value)
   * Input     : { name: 'Fiction', description: 'y'.repeat(200), ... }
   * Expected  : errors.description = undefined
   */
  it('UT_BK_EX2 – chấp nhận description đúng 200 ký tự (boundary value biên trên)', () => {
    const form: CreateCategoryFormState = { ...validCategoryForm(), description: 'y'.repeat(200) };
    const { errors } = validateCreateCategory(form);

    expect(errors.description).toBeUndefined();
  });
});