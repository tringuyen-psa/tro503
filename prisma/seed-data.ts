import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const THANH_VIEN = ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt']

async function main() {
  console.log('Start seeding test data...')

  try {
    // Xóa dữ liệu cũ
    await prisma.quanLyChiTieu.deleteMany()
    await prisma.quanLyThang.deleteMany()
    await prisma.thanhVien.deleteMany()

    // Tạo thành viên
    console.log('Creating thanh_vien...')
    for (const ten of THANH_VIEN) {
      await prisma.thanhVien.create({
        data: {
          ten,
          trangThai: 'hoat_dong'
        }
      })
    }
    console.log(`Created ${THANH_VIEN.length} thanh_vien`)

    // Tạo các tháng quản lý (2025-10, 2025-11, 2025-12)
    console.log('Creating quan_ly_thang...')
    const thangs = ['2025-10', '2025-11', '2025-12']
    for (const thang of thangs) {
      await prisma.quanLyThang.create({
        data: {
          thang_dang_chi_tieu: thang
        }
      })
    }
    console.log(`Created ${thangs.length} quan_ly_thang`)

    // Tạo chi tiêu mẫu cho tháng 10
    console.log('Creating sample data for October 2025...')
    const sampleDataOctober = [
      {
        thang: '2025-10',
        tenKhoanChi: 'Đi chợ siêu thị tháng 10',
        tongTien: 850000,
        nguoiChi: 'Trí',
        tienMoiNguoi: 170000,
        nguoiTieu: ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt'],
        ngayChi: new Date('2025-10-05'),
        trangThai: 'hoan_thanh'
      },
      {
        thang: '2025-10',
        tenKhoanChi: 'Tiền điện tháng 10',
        tongTien: 450000,
        nguoiChi: 'Long',
        tienMoiNguoi: 90000,
        nguoiTieu: ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt'],
        ngayChi: new Date('2025-10-10'),
        trangThai: 'hoan_thanh'
      },
      {
        thang: '2025-10',
        tenKhoanChi: 'Đặt đồ ăn tối',
        tongTien: 320000,
        nguoiChi: 'Đức',
        tienMoiNguoi: 80000,
        nguoiTieu: ['Đức', 'Toàn', 'Đạt'],
        ngayChi: new Date('2025-10-15'),
        trangThai: 'hoan_thanh'
      }
    ]

    for (const item of sampleDataOctober) {
      await prisma.quanLyChiTieu.create({ data: item })
    }
    console.log(`Created ${sampleDataOctober.length} chi_tieu for October`)

    // Tạo chi tiêu mẫu cho tháng 11
    console.log('Creating sample data for November 2025...')
    const sampleDataNovember = [
      {
        thang: '2025-11',
        tenKhoanChi: 'Đi chợ siêu thị tháng 11',
        tongTien: 920000,
        nguoiChi: 'Toàn',
        tienMoiNguoi: 184000,
        nguoiTieu: ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt'],
        ngayChi: new Date('2025-11-02'),
        trangThai: 'hoan_thanh'
      },
      {
        thang: '2025-11',
        tenKhoanChi: 'Tiền nước tháng 11',
        tongTien: 280000,
        nguoiChi: 'Đạt',
        tienMoiNguoi: 56000,
        nguoiTieu: ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt'],
        ngayChi: new Date('2025-11-05'),
        trangThai: 'hoan_thanh'
      },
      {
        thang: '2025-11',
        tenKhoanChi: 'Đi ăn cà phê',
        tongTien: 150000,
        nguoiChi: 'Trí',
        tienMoiNguoi: 50000,
        nguoiTieu: ['Trí', 'Long', 'Đức'],
        ngayChi: new Date('2025-11-08'),
        trangThai: 'hoan_thanh'
      },
      {
        thang: '2025-11',
        tenKhoanChi: 'Mua đồ dùng trong nhà',
        tongTien: 680000,
        nguoiChi: 'Long',
        tienMoiNguoi: 136000,
        nguoiTieu: ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt'],
        ngayChi: new Date('2025-11-12'),
        trangThai: 'hoan_thanh'
      },
      {
        thang: '2025-11',
        tenKhoanChi: 'Đặt đồ ăn tối cuối tuần',
        tongTien: 420000,
        nguoiChi: 'Đức',
        tienMoiNguoi: 84000,
        nguoiTieu: ['Đức', 'Toàn', 'Đạt'],
        ngayChi: new Date('2025-11-15'),
        trangThai: 'hoan_thanh'
      }
    ]

    for (const item of sampleDataNovember) {
      await prisma.quanLyChiTieu.create({ data: item })
    }
    console.log(`Created ${sampleDataNovember.length} chi_tieu for November`)

    // Set tháng hiện tại là 2025-11
    console.log('Setting current month to November 2025...')
    await prisma.quanLyThang.deleteMany()
    await prisma.quanLyThang.create({
      data: {
        thang_dang_chi_tieu: '2025-11'
      }
    })

    console.log('Seeding completed successfully!')
    console.log('Summary:')
    console.log(`- ${THANH_VIEN.length} thành viên`)
    console.log(`- Sample data for 2 months: October 2025, November 2025`)
    console.log(`- ${sampleDataOctober.length + sampleDataNovember.length} chi tiêu records`)
    console.log(`- Current month: November 2025`)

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