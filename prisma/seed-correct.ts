import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const THANH_VIEN = ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt']

async function main() {
  console.log('Bắt đầu tạo dữ liệu test đúng logic...')

  try {
    // Tạo thành viên
    console.log('Tạo thành viên...')
    for (const ten of THANH_VIEN) {
      await prisma.thanhVien.create({
        data: { ten, trangThai: 'hoat_dong' }
      })
    }
    console.log(`Đã tạo ${THANH_VIEN.length} thành viên`)

    // Tạo tháng quản lý (tháng 11/2025 làm tháng hiện tại)
    console.log('Tạo quản lý tháng...')
    await prisma.quanLyThang.create({
      data: { thang_dang_chi_tieu: '2025-11' }
    })
    console.log('Đã tạo tháng hiện tại: 2025-11')

    // Tạo chi tiêu mẫu với đúng logic
    console.log('Tạo dữ liệu chi tiêu đúng logic...')

    const chiTieuData = [
      // Khoản 1: 5 người cùng hưởng
      {
        thang: '2025-11',
        tenKhoanChi: 'Đi chợ siêu thị Co.opmart',
        tongTien: 1000000,
        nguoiChi: 'Trí',
        nguoiTieu: ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt'],
        ngayChi: new Date('2025-11-05'),
        trangThai: 'hoan_thanh'
      },
      // Khoản 2: 3 người cùng hưởng
      {
        thang: '2025-11',
        tenKhoanChi: 'Đi ăn trưa đặc biệt',
        tongTien: 450000,
        nguoiChi: 'Long',
        nguoiTieu: ['Trí', 'Long', 'Đức'],
        ngayChi: new Date('2025-11-08'),
        trangThai: 'hoan_thanh'
      },
      // Khoản 3: 2 người cùng hưởng
      {
        thang: '2025-11',
        tenKhoanChi: 'Đặt đồ ăn tối cuối tuần',
        tongTien: 320000,
        nguoiChi: 'Đức',
        nguoiTieu: ['Đức', 'Toàn'],
        ngayChi: new Date('2025-11-10'),
        trangThai: 'hoan_thanh'
      },
      // Khoản 4: 4 người cùng hưởng
      {
        thang: '2025-11',
        tenKhoanChi: 'Mua nước suối và đồ uống',
        tongTien: 200000,
        nguoiChi: 'Toàn',
        nguoiTieu: ['Trí', 'Long', 'Đức', 'Toàn'],
        ngayChi: new Date('2025-11-12'),
        trangThai: 'hoan_thanh'
      },
      // Khoản 5: 5 người cùng hưởng
      {
        thang: '2025-11',
        tenKhoanChi: 'Tiền điện tháng 11',
        tongTien: 850000,
        nguoiChi: 'Đạt',
        nguoiTieu: ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt'],
        ngayChi: new Date('2025-11-15'),
        trangThai: 'hoan_thanh'
      },
      // Khoản 6: Chỉ 1 người hưởng
      {
        thang: '2025-11',
        tenKhoanChi: 'Trà sữa cho Đức',
        tongTien: 65000,
        nguoiChi: 'Đức',
        nguoiTieu: ['Đức'],
        ngayChi: new Date('2025-11-18'),
        trangThai: 'hoan_thanh'
      }
    ]

    // Tạo chi tiêu với tính toán đúng
    for (const chiTieu of chiTieuData) {
      const soNguoiTieu = chiTieu.nguoiTieu.length
      const tienMoiNguoi = Math.round(chiTieu.tongTien / soNguoiTieu)

      await prisma.quanLyChiTieu.create({
        data: {
          thang: chiTieu.thang,
          tenKhoanChi: chiTieu.tenKhoanChi,
          tongTien: chiTieu.tongTien,
          nguoiChi: chiTieu.nguoiChi,
          tienMoiNguoi: tienMoiNguoi,
          nguoiTieu: chiTieu.nguoiTieu,
          ngayChi: chiTieu.ngayChi,
          trangThai: chiTieu.trangThai
        }
      })

      console.log(`✓ ${chiTieu.tenKhoanChi}: ${chiTieu.tongTien.toLocaleString('vi-VN')}đ ÷ ${soNguoiTieu} người = ${tienMoiNguoi.toLocaleString('vi-VN')}đ/người`)
    }

    console.log('\n=== TÓM TẮT DỮ LIỆU ĐÃ TẠO ===')
    console.log(`📅 Tháng: 2025-11`)
    console.log(`👥 Thành viên: ${THANH_VIEN.join(', ')}`)
    console.log(`💰 Tổng số khoản chi tiêu: ${chiTieuData.length}`)
    console.log(`💵 Tổng tiền chi: ${chiTieuData.reduce((sum, item) => sum + item.tongTien, 0).toLocaleString('vi-VN')}đ`)

    console.log('\n=== CHI TIẾT KHOẢN CHI ===')
    chiTieuData.forEach((item, index) => {
      const soNguoi = item.nguoiTieu.length
      const tienMoiNguoi = Math.round(item.tongTien / soNguoi)
      console.log(`${index + 1}. ${item.tenKhoanChi}`)
      console.log(`   - Người chi: ${item.nguoiChi}`)
      console.log(`   - Người tiêu: ${item.nguoiTieu.join(', ')} (${soNguoi} người)`)
      console.log(`   - Tổng tiền: ${item.tongTien.toLocaleString('vi-VN')}đ`)
      console.log(`   - Tiền/người: ${tienMoiNguoi.toLocaleString('vi-VN')}đ`)
      console.log('')
    })

    console.log('✅ Tạo dữ liệu test thành công!')

  } catch (error) {
    console.error('Lỗi khi tạo dữ liệu:', error)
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