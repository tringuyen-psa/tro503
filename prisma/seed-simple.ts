import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')

  try {
    // Insert thành viên
    await prisma.$executeRaw`
      INSERT INTO thanh_vien (id, ten, trang_thai, ngay_tao)
      VALUES (gen_random_uuid(), 'Trí', 'hoat_dong', NOW())
    `
    await prisma.$executeRaw`
      INSERT INTO thanh_vien (id, ten, trang_thai, ngay_tao)
      VALUES (gen_random_uuid(), 'Long', 'hoat_dong', NOW())
    `
    await prisma.$executeRaw`
      INSERT INTO thanh_vien (id, ten, trang_thai, ngay_tao)
      VALUES (gen_random_uuid(), 'Đức', 'hoat_dong', NOW())
    `
    await prisma.$executeRaw`
      INSERT INTO thanh_vien (id, ten, trang_thai, ngay_tao)
      VALUES (gen_random_uuid(), 'Toàn', 'hoat_dong', NOW())
    `
    await prisma.$executeRaw`
      INSERT INTO thanh_vien (id, ten, trang_thai, ngay_tao)
      VALUES (gen_random_uuid(), 'Đạt', 'hoat_dong', NOW())
    `
    console.log('Created thanh_vien')

    // Insert tháng hiện tại
    await prisma.$executeRaw`
      INSERT INTO quan_ly_thang (id, thang_dang_chi_tieu, ngay_cap_nhat)
      VALUES (gen_random_uuid(), '2025-11', NOW())
    `
    console.log('Created quan_ly_thang')

    // Insert chi tiêu mẫu
    await prisma.$executeRaw`
      INSERT INTO quan_ly_chi_tieu (id, thang, ten_khoan_chi, tong_tien, nguoi_chi, tien_moi_nguoi, nguoi_tieu, ngay_chi, ngay_tao, trang_thai)
      VALUES (gen_random_uuid(), '2025-11', 'Đi chợ siêu thị', 500000, 'Trí', 100000, ARRAY['Trí', 'Long', 'Đức', 'Toàn', 'Đạt'], NOW(), NOW(), 'hoan_thanh')
    `

    await prisma.$executeRaw`
      INSERT INTO quan_ly_chi_tieu (id, thang, ten_khoan_chi, tong_tien, nguoi_chi, tien_moi_nguoi, nguoi_tieu, ngay_chi, ngay_tao, trang_thai)
      VALUES (gen_random_uuid(), '2025-11', 'Tiền nước tháng 11', 300000, 'Long', 60000, ARRAY['Trí', 'Long', 'Đức', 'Toàn', 'Đạt'], NOW() - INTERVAL '1 day', NOW(), 'hoan_thanh')
    `

    await prisma.$executeRaw`
      INSERT INTO quan_ly_chi_tieu (id, thang, ten_khoan_chi, tong_tien, nguoi_chi, tien_moi_nguoi, nguoi_tieu, ngay_chi, ngay_tao, trang_thai)
      VALUES (gen_random_uuid(), '2025-11', 'Đặt đồ ăn tối', 240000, 'Đức', 80000, ARRAY['Đức', 'Toàn', 'Đạt'], NOW() - INTERVAL '2 days', NOW(), 'hoan_thanh')
    `
    console.log('Created sample quan_ly_chi_tieu')

    console.log('Seeding finished.')
  } catch (error) {
    console.error('Error during seeding:', error)
    throw error
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })