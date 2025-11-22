const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function checkDatabase() {
  try {
    console.log('=== KẾT NỐI DATABASE ===')

    // Kiểm tra thành viên
    const thanhVien = await prisma.thanhVien.findMany()
    console.log('\nThành viên:', thanhVien.length, 'người')
    thanhVien.forEach(tv => console.log(`- ${tv.ten} (${tv.trangThai})`))

    // Kiểm tra tháng
    const thang = await prisma.quanLyThang.findMany()
    console.log('\nQuản lý tháng:', thang.length, 'tháng')
    thang.forEach(t => console.log(`- ${t.thang} (${t.trangThai})`))

    // Kiểm tra chi tiêu
    const chiTieu = await prisma.quanLyChiTieu.findMany()
    console.log('\nChi tiêu:', chiTieu.length, 'khoản')
    chiTieu.forEach(ct => {
      console.log(`- ${ct.tenKhoanChi}: ${ct.tongTien}đ (người chi: ${ct.nguoiChi})`)
    })

  } catch (error) {
    console.error('Lỗi:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkDatabase()