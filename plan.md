# Kế hoạch phát triển trang quản lý chi tiêu trong trọ - TienTro

## Tổng quan
Dự án xây dựng trang web quản lý chi tiêu cho 5 người trong trọ (Trí, Long, Đức, Toàn, Đạt) sử dụng Next.js và PostgreSQL.

## Mục tiêu chính
1. Quản lý chi tiêu hàng tháng cho nhóm người trong trọ
2. Theo dõi ai chi tiền, ai tiêu tiền
3. Tính toán số dư của từng người (tiền chi - tiền tiêu)
4. Thống kê và báo cáo theo tháng

## Cấu trúc Database

### Schema: TienTro

#### 1. Table: quan_ly_thang
```sql
CREATE TABLE quan_ly_thang (
    id SERIAL PRIMARY KEY,
    thang VARCHAR(7) NOT NULL, -- Format: 'YYYY-MM'
    trang_thai VARCHAR(20) DEFAULT 'hoat_dong', -- hoat_dong, dong
    ngay_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(thang)
);
```

#### 2. Table: quan_ly_chi_tieu
```sql
CREATE TABLE quan_ly_chi_tieu (
    id SERIAL PRIMARY KEY,
    thang_id INTEGER REFERENCES quan_ly_thang(id),
    ten_khoan_chi VARCHAR(255) NOT NULL,
    tong_tien DECIMAL(10,2) NOT NULL,
    nguoi_chi VARCHAR(50) NOT NULL, -- Người đã trả tiền
    tien_moi_nguoi DECIMAL(10,2) NOT NULL, -- Tiền mỗi người phải đóng
    nguoi_tieu TEXT[], -- Mảng người tiêu (ví dụ: '{Trí,Long,Đức,Toàn,Đạt}')
    ngay_chi DATE NOT NULL,
    ngay_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    trang_thai VARCHAR(20) DEFAULT 'hoan_thanh' -- hoan_thanh, da_huy
);
```

#### 3. Table: thanh_vien
```sql
CREATE TABLE thanh_vien (
    id SERIAL PRIMARY KEY,
    ten VARCHAR(50) UNIQUE NOT NULL,
    trang_thai VARCHAR(20) DEFAULT 'hoat_dong', -- hoat_dong, nghi_trọ
    ngay_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Các tính năng chính

### 1. Trang chủ - Nhập chi tiêu nhanh
- Form nhập nhanh với các trường:
  - Tổng tiền (số)
  - Tên khoản chi (text)
  - Người chi (dropdown 5 thành viên)
  - Người tiêu (checkbox multi-select, có option "Tất cả")
  - Ngày chi (date picker, mặc định hôm nay)
- Tự động tính tiền mỗi người = tổng tiền / số người tiêu
- Lưu transaction cho tháng hiện tại

### 2. Quản lý tháng
- Tự động tạo/cập nhật quan_ly_thang cho tháng hiện tại
- Chuyển đổi giữa các tháng
- Hiển thị trạng thái tháng

### 3. Thống kê theo tháng
- Bảng tổng hợp cho từng thành viên:
  - Tổng tiền đã chi
  - Tổng tiền đã tiêu
  - Số dư = Tổng chi - Tổng tiêu
- Biểu đồ trực quan hóa chi tiêu

### 4. Lịch sử chi tiêu
- Danh sách tất cả khoản chi theo tháng
- Tính năng lọc:
  - Theo người chi
  - Theo người tiêu
  - Theo khoảng ngày
  - Theo khoảng tiền
- Sắp xếp theo ngày, tiền

### 5. Chi tiết thành viên
- Xem chi tiết các khoản chi của mỗi thành viên
- Số dư hiện tại
- Lịch sử giao dịch

## Cấu trúc thư mục dự án

```
tientro/
├── src/
│   ├── app/
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                    # Trang chủ - nhập chi tiêu nhanh
│   │   │   ├── thong-ke/
│   │   │   │   └── page.tsx               # Thống kê tháng
│   │   │   ├── lich-su/
│   │   │   │   └── page.tsx               # Lịch sử chi tiêu
│   │   │   ├── thanh-vien/
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx           # Chi tiết thành viên
│   │   │   └── thang/
│   │   │       └── [thang]/
│   │   │           └── page.tsx           # Chi tiết tháng
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── checkbox.tsx
│   │   │   └── table.tsx
│   │   ├── forms/
│   │   │   └── NhapChiTieuForm.tsx        # Form nhập chi tiêu nhanh
│   │   └── charts/
│   │       └── BieuDoThongKe.tsx          # Biểu đồ thống kê
│   ├── lib/
│   │   ├── db.ts                          # Kết nối database
│   │   ├── actions.ts                     # Server actions
│   │   └── utils.ts                       # Helper functions
│   └── types/
│       └── index.ts                       # TypeScript types
├── public/
├── package.json
├── next.config.js
├── tailwind.config.js
└── .env.local
```

## Công nghệ sử dụng

- **Frontend**: Next.js 14 (App Router)
- **UI**: Tailwind CSS + shadcn/ui
- **Database**: PostgreSQL (Neon)
- **ORM**: Prisma
- **Deployment**: Vercel

## Quy trình xử lý chi tiêu

1. **Nhập chi tiêu mới**:
   - User chọn người chi (A)
   - Chọn người tiêu (B, C, D)
   - Nhập tổng tiền (100k)
   - Hệ thống tính: tiền mỗi người = 100k / 3 = 33.33k
   - Lưu vào database:
     - A: +100k (chi), -33.33k (tiêu) = +66.67k
     - B: -33.33k (tiêu)
     - C: -33.33k (tiêu)
     - D: -33.33k (tiêu)

2. **Tính số dư**:
   - Số dư = Tổng tiền đã chi - Tổng tiền đã tiêu
   - Dương: Đã đóng nhiều hơn tiêu, được hoàn tiền
   - Âm: Đã tiêu nhiều hơn đóng, cần đóng thêm

## API Endpoints (Server Actions)

- `createChiTieu(data)` - Tạo khoản chi mới
- `getThongKeThang(thang)` - Lấy thống kê tháng
- `getLichSuChiTieu(filters)` - Lấy lịch sử chi tiêu
- `getThanhVienDetail(thanhVienId, thang)` - Chi tiết thành viên
- `getQuanLyThang(thang)` - Thông tin tháng

## Validation Rules

- Tổng tiền > 0
- Người chi phải là một trong 5 thành viên
- Người tiêu ít nhất 1 người, tối đa 5 người
- Ngày chi không được trong tương lai
- Tháng format 'YYYY-MM'

## Mẫu dữ liệu ban đầu

```sql
INSERT INTO thanh_vien (ten) VALUES
('Trí'), ('Long'), ('Đức'), ('Toàn'), ('Đạt');

-- Tự động tạo tháng hiện tại khi ứng dụng khởi động
INSERT INTO quan_ly_thang (thang) VALUES ('2025-11')
ON CONFLICT (thang) DO NOTHING;
```

## Phát triển theo giai đoạn

### Phase 1: Cơ bản (1-2 tuần)
- Setup project Next.js + Tailwind
- Kết nối database PostgreSQL
- Tạo schema và tables
- Form nhập chi tiêu nhanh
- Hiển thị lịch sử cơ bản

### Phase 2: Thống kê (1 tuần)
- Bảng tổng hợp tháng
- Biểu đồ thống kê
- Lọc và sắp xếp

### Phase 3: Nâng cao (1 tuần)
- Responsive design
- Export data
- Optimizations
- Testing

## Deployment

1. Setup Vercel project
2. Connect GitHub repository
3. Configure environment variables
4. Setup database (Neon)
5. Deploy and test

---

**Lưu ý**: Design đơn giản, tập trung vào functionality, không quá nhiều bảng quan hệ phức tạp.