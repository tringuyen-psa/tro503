import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const THANH_VIEN = ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt']

async function main() {
  console.log('Start seeding...')

  // Xóa dữ liệu cũ
  await prisma.quanLyChiTieu.deleteMany()
  await prisma.quanLyThang.deleteMany()
  await prisma.thanhVien.deleteMany()

  // Tạo thành viên với UUID v4
  for (const ten of THANH_VIEN) {
    await prisma.thanhVien.create({
      data: {
        ten,
        trangThai: 'hoat_dong'
      }
    })
  }
  console.log('Created thanh_vien with UUID v4')

  // Tạo tháng hiện tại (2025-11) với UUID v4
  const quanLyThang = await prisma.quanLyThang.create({
    data: {
      thang_dang_chi_tieu: '2025-11'
    }
  })
  console.log('Created quan_ly_thang with UUID v4, thang_dang_chi_tieu: 2025-11')

  // Tạo một vài khoản chi tiêu mẫu với UUID v4
  const sampleChiTieu = [
    {
      tenKhoanChi: 'Đi chợ siêu thị',
      tongTien: 500000,
      nguoiChi: 'Trí',
      tienMoiNguoi: 100000,
      nguoiTieu: ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt'],
      ngayChi: new Date()
    },
    {
      tenKhoanChi: 'Tiền nước tháng 11',
      tongTien: 300000,
      nguoiChi: 'Long',
      tienMoiNguoi: 60000,
      nguoiTieu: ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt'],
      ngayChi: new Date(Date.now() - 24 * 60 * 60 * 1000)
    },
    {
      tenKhoanChi: 'Đặt đồ ăn tối',
      tongTien: 240000,
      nguoiChi: 'Đức',
      tienMoiNguoi: 80000,
      nguoiTieu: ['Đức', 'Toàn', 'Đạt'],
      ngayChi: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    }
  ]

  for (const chiTieu of sampleChiTieu) {
    await prisma.quanLyChiTieu.create({
      data: {
        thang: quanLyThang.thang_dang_chi_tieu, // Lấy tháng hiện tại từ quan_ly_thang
        ...chiTieu,
        trangThai: 'hoan_thanh'
      }
    })
  }
  console.log('Created sample quan_ly_chi_tieu with UUID v4')

  console.log('Seeding finished.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })