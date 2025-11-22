import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const THANH_VIEN = ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt']

async function main() {
  console.log('Start seeding...')

  try {
    // Xóa dữ liệu cũ
    await prisma.$executeRaw`DELETE FROM quan_ly_chi_tieu`
    await prisma.$executeRaw`DELETE FROM quan_ly_thang`
    await prisma.$executeRaw`DELETE FROM thanh_vien`

    // Tạo thành viên
    for (const ten of THANH_VIEN) {
      await prisma.$executeRaw`INSERT INTO thanh_vien (ten, trang_thai) VALUES (${ten}, 'hoat_dong')`
    }
    console.log('Created thanh_vien')

    // Tạo tháng hiện tại
    await prisma.$executeRaw`INSERT INTO quan_ly_thang (thang_dang_chi_tieu) VALUES ('2025-11')`
    console.log('Created quan_ly_thang')

    // Lấy ID của tháng vừa tạo
    const monthResult = await prisma.$queryRaw`SELECT id FROM quan_ly_thang WHERE thang_dang_chi_tieu = '2025-11' LIMIT 1`

    // Tạo chi tiêu mẫu
    const sampleChiTieu = [
      {
        ten_khoan_chi: 'Đi chợ siêu thị',
        tong_tien: 500000,
        nguoi_chi: 'Trí',
        tien_moi_nguoi: 100000,
        nguoi_tieu: ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt'],
        ngay_chi: new Date()
      },
      {
        ten_khoan_chi: 'Tiền nước tháng 11',
        tong_tien: 300000,
        nguoi_chi: 'Long',
        tien_moi_nguoi: 60000,
        nguoi_tieu: ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt'],
        ngay_chi: new Date(Date.now() - 24 * 60 * 60 * 1000)
      },
      {
        ten_khoan_chi: 'Đặt đồ ăn tối',
        tong_tien: 240000,
        nguoi_chi: 'Đức',
        tien_moi_nguoi: 80000,
        nguoi_tieu: ['Đức', 'Toàn', 'Đạt'],
        ngay_chi: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      }
    ]

    for (const chiTieu of sampleChiTieu) {
      await prisma.$executeRaw`
        INSERT INTO quan_ly_chi_tieu (thang, ten_khoan_chi, tong_tien, nguoi_chi, tien_moi_nguoi, nguoi_tieu, ngay_chi, trang_thai)
        VALUES ('2025-11', ${chiTieu.ten_khoan_chi}, ${chiTieu.tong_tien}, ${chiTieu.nguoi_chi}, ${chiTieu.tien_moi_nguoi}, ${chiTieu.nguoi_tieu}, ${chiTieu.ngay_chi}, 'hoan_thanh')
      `
    }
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