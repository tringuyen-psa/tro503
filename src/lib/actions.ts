'use server'

import { prisma } from '@/lib/db'
import { THANH_VIEN, ThongKeThang, ChiTieuItem } from '@/types'

export async function createChiTieu(data: {
  tenKhoanChi: string
  tongTien: number
  nguoiChi: string
  nguoiTieu: string[]
  ngayChi: Date
  tienMoiNguoi: number
}) {
  try {
    // Lấy tháng đang chi tiêu hiện tại từ quan_ly_thang
    const quanLyThang = await prisma.quanLyThang.findFirst({
      orderBy: { ngay_cap_nhat: 'desc' }
    })

    if (!quanLyThang) {
      // Nếu chưa có, tạo mới với tháng hiện tại
      const thangHienTai = new Date().toISOString().slice(0, 7)
      const newQuanLyThang = await prisma.quanLyThang.create({
        data: {
          thang_dang_chi_tieu: thangHienTai
        }
      })

      // Tạo chi tiêu mới với tháng hiện tại
      const chiTieu = await prisma.quanLyChiTieu.create({
        data: {
          thang: newQuanLyThang.thang_dang_chi_tieu,
          tenKhoanChi: data.tenKhoanChi,
          tongTien: data.tongTien,
          nguoiChi: data.nguoiChi,
          tienMoiNguoi: data.tienMoiNguoi,
          nguoiTieu: data.nguoiTieu,
          ngayChi: data.ngayChi,
          trangThai: 'hoan_thanh'
        }
      })

      return { success: true, data: {
        id: chiTieu.id,
        thang: chiTieu.thang,
        tenKhoanChi: chiTieu.tenKhoanChi,
        tongTien: Number(chiTieu.tongTien),
        nguoiChi: chiTieu.nguoiChi,
        tienMoiNguoi: Number(chiTieu.tienMoiNguoi),
        nguoiTieu: chiTieu.nguoiTieu,
        ngayChi: chiTieu.ngayChi,
        ngayTao: chiTieu.ngayTao,
        trangThai: chiTieu.trangThai
      }}
    }

    // Tạo chi tiêu mới với tháng đang chi tiêu
    const chiTieu = await prisma.quanLyChiTieu.create({
      data: {
        thang: quanLyThang.thang_dang_chi_tieu,
        tenKhoanChi: data.tenKhoanChi,
        tongTien: data.tongTien,
        nguoiChi: data.nguoiChi,
        tienMoiNguoi: data.tienMoiNguoi,
        nguoiTieu: data.nguoiTieu,
        ngayChi: data.ngayChi,
        trangThai: 'hoan_thanh'
      }
    })

    return { success: true, data: {
        id: chiTieu.id,
        thang: chiTieu.thang,
        tenKhoanChi: chiTieu.tenKhoanChi,
        tongTien: Number(chiTieu.tongTien),
        nguoiChi: chiTieu.nguoiChi,
        tienMoiNguoi: Number(chiTieu.tienMoiNguoi),
        nguoiTieu: chiTieu.nguoiTieu,
        ngayChi: chiTieu.ngayChi,
        ngayTao: chiTieu.ngayTao,
        trangThai: chiTieu.trangThai
      }}
  } catch (error) {
    console.error('Error creating chi tieu:', error)
    return { success: false, error: 'Không thể tạo khoản chi tiêu' }
  }
}

export async function getThongKeThang(thang: string = new Date().toISOString().slice(0, 7)): Promise<ThongKeThang[]> {
  try {
    // Lấy chi tiêu theo tháng - Optimized with database aggregation
    const chiTieuList = await prisma.quanLyChiTieu.findMany({
      where: {
        thang: thang,
        trangThai: 'hoan_thanh'
      },
      select: {
        nguoiChi: true,
        tongTien: true,
        nguoiTieu: true,
        tienMoiNguoi: true
      }
    })

    if (chiTieuList.length === 0) {
      return THANH_VIEN.map(thanhVien => ({
        thanhVien,
        tongTienChi: 0,
        tongTienTieu: 0,
        soDu: 0
      }))
    }

    // Sử dụng aggregation để tối ưu hiệu năng - Convert Decimal to number
    const thongKe: ThongKeThang[] = THANH_VIEN.map(thanhVien => {
      const tongTienChi = chiTieuList
        .filter(chiTieu => chiTieu.nguoiChi === thanhVien)
        .reduce((sum, chiTieu) => sum + Number(chiTieu.tongTien), 0)

      const tongTienTieu = chiTieuList
        .filter(chiTieu => chiTieu.nguoiTieu.includes(thanhVien))
        .reduce((sum, chiTieu) => sum + Number(chiTieu.tienMoiNguoi), 0)

      return {
        thanhVien,
        tongTienChi,
        tongTienTieu,
        soDu: tongTienChi - tongTienTieu
      }
    })

    return thongKe
  } catch (error) {
    console.error('Error getting thong ke thang:', error)
    return []
  }
}

export async function getLichSuChiTieu(
  thang: string = new Date().toISOString().slice(0, 7),
  filters?: {
    nguoiChi?: string
    nguoiTieu?: string
    tuNgay?: Date
    denNgay?: Date
  }
): Promise<ChiTieuItem[]> {
  try {
    let chiTieuList = await prisma.quanLyChiTieu.findMany({
      where: {
        thang: thang,
        trangThai: 'hoan_thanh'
      },
      orderBy: [
        { ngayTao: 'desc' },
        { ngayChi: 'desc' }
      ]
    })

    // Apply filters
    if (filters) {
      if (filters.nguoiChi) {
        chiTieuList = chiTieuList.filter(item => item.nguoiChi === filters.nguoiChi)
      }

      if (filters.nguoiTieu) {
        chiTieuList = chiTieuList.filter(item => item.nguoiTieu.includes(filters.nguoiTieu!))
      }

      if (filters.tuNgay) {
        chiTieuList = chiTieuList.filter(item => item.ngayChi >= filters.tuNgay!)
      }

      if (filters.denNgay) {
        chiTieuList = chiTieuList.filter(item => item.ngayChi <= filters.denNgay!)
      }
    }

    return chiTieuList.map(item => ({
      id: item.id,
      tenKhoanChi: item.tenKhoanChi,
      tongTien: Number(item.tongTien),
      nguoiChi: item.nguoiChi,
      tienMoiNguoi: Number(item.tienMoiNguoi),
      nguoiTieu: item.nguoiTieu,
      ngayChi: new Date(item.ngayChi),
      trangThai: item.trangThai
    }))
  } catch (error) {
    console.error('Error getting lich su chi tieu:', error)
    return []
  }
}

// Lấy thông tin tháng đang chi tiêu hiện tại
export async function getThangHienTai() {
  try {
    const quanLyThang = await prisma.quanLyThang.findFirst({
      orderBy: { ngay_cap_nhat: 'desc' }
    })
    return quanLyThang
  } catch (error) {
    console.error('Error getting thang hien tai:', error)
    return null
  }
}

// Cập nhật tháng đang chi tiêu
export async function updateThangDangChiTieu(thangMoi: string) {
  try {
    // Xóa tất cả records cũ
    await prisma.quanLyThang.deleteMany()

    // Tạo record mới với tháng mới
    const quanLyThang = await prisma.quanLyThang.create({
      data: {
        thang_dang_chi_tieu: thangMoi
      }
    })

    return { success: true, data: quanLyThang }
  } catch (error) {
    console.error('Error updating thang dang chi tieu:', error)
    return { success: false, error: 'Không thể cập nhật tháng đang chi tiêu' }
  }
}

// Lấy danh sách các tháng có chi tiêu (distinct) - Optimized with single query
export async function getDanhSachThang() {
  try {
    const result = await prisma.quanLyChiTieu.groupBy({
      by: ['thang'],
      where: {
        trangThai: 'hoan_thanh',
        thang: {
          not: ''
        }
      },
      _count: {
        id: true
      },
      orderBy: {
        thang: 'desc'
      }
    })

    return result.map(item => ({
      thang: item.thang,
      soKhoan: item._count?.id || 0
    }))
  } catch (error) {
    console.error('Error getting danh sach thang:', error)
    return []
  }
}

// Update chi tiêu
export async function updateChiTieu(id: string, data: {
  tenKhoanChi: string
  tongTien: number
  nguoiChi: string
  nguoiTieu: string[]
  ngayChi: Date
  tienMoiNguoi: number
}) {
  try {
    const chiTieu = await prisma.quanLyChiTieu.update({
      where: { id },
      data: {
        tenKhoanChi: data.tenKhoanChi,
        tongTien: data.tongTien,
        nguoiChi: data.nguoiChi,
        tienMoiNguoi: data.tienMoiNguoi,
        nguoiTieu: data.nguoiTieu,
        ngayChi: data.ngayChi
      }
    })

    return { success: true, data: {
      id: chiTieu.id,
      thang: chiTieu.thang,
      tenKhoanChi: chiTieu.tenKhoanChi,
      tongTien: Number(chiTieu.tongTien),
      nguoiChi: chiTieu.nguoiChi,
      tienMoiNguoi: Number(chiTieu.tienMoiNguoi),
      nguoiTieu: chiTieu.nguoiTieu,
      ngayChi: chiTieu.ngayChi,
      ngayTao: chiTieu.ngayTao,
      trangThai: chiTieu.trangThai
    }}
  } catch (error) {
    console.error('Error updating chi tieu:', error)
    return { success: false, error: 'Không thể cập nhật khoản chi tiêu' }
  }
}

// Delete chi tiêu (soft delete)
export async function deleteChiTieu(id: string) {
  try {
    await prisma.quanLyChiTieu.update({
      where: { id },
      data: {
        thang: '',
        trangThai: 'pending'
      }
    })

    return { success: true }
  } catch (error) {
    console.error('Error deleting chi tieu:', error)
    return { success: false, error: 'Không thể xóa khoản chi tiêu' }
  }
}

// Get single chi tiêu by ID
export async function getChiTieuById(id: string) {
  try {
    const chiTieu = await prisma.quanLyChiTieu.findUnique({
      where: { id }
    })

    if (!chiTieu) {
      return null
    }

    return {
      id: chiTieu.id,
      tenKhoanChi: chiTieu.tenKhoanChi,
      tongTien: Number(chiTieu.tongTien),
      nguoiChi: chiTieu.nguoiChi,
      tienMoiNguoi: Number(chiTieu.tienMoiNguoi),
      nguoiTieu: chiTieu.nguoiTieu,
      ngayChi: chiTieu.ngayChi,
      thang: chiTieu.thang,
      trangThai: chiTieu.trangThai
    }
  } catch (error) {
    console.error('Error getting chi tieu by id:', error)
    return null
  }
}

export async function initializeThanhVien() {
  try {
    // Kiểm tra xem đã có thành viên nào chưa
    const existingMembers = await prisma.thanhVien.count()

    if (existingMembers === 0) {
      // Thêm 5 thành viên mặc định
      await prisma.thanhVien.createMany({
        data: THANH_VIEN.map(ten => ({
          ten,
          trangThai: 'hoat_dong'
        }))
      })
    }
  } catch (error) {
    console.error('Error initializing thanh vien:', error)
  }
}

// Lấy tất cả chi tiêu theo tháng đang chi tiêu hiện tại
export async function getChiTieuThangHienTai() {
  try {
    // Lấy tháng đang chi tiêu hiện tại
    const quanLyThang = await prisma.quanLyThang.findFirst({
      orderBy: { ngay_cap_nhat: 'desc' }
    })

    if (!quanLyThang) {
      return []
    }

    // Lấy tất cả chi tiêu của tháng đang chi tiêu
    const chiTieuList = await prisma.quanLyChiTieu.findMany({
      where: {
        thang: quanLyThang.thang_dang_chi_tieu
      },
      orderBy: [
        { ngayTao: 'desc' },
        { ngayChi: 'desc' }
      ]
    })

    return chiTieuList.map(item => ({
      id: item.id,
      tenKhoanChi: item.tenKhoanChi,
      tongTien: Number(item.tongTien),
      nguoiChi: item.nguoiChi,
      tienMoiNguoi: Number(item.tienMoiNguoi),
      nguoiTieu: item.nguoiTieu,
      ngayChi: new Date(item.ngayChi),
      trangThai: item.trangThai
    }))
  } catch (error) {
    console.error('Error getting chi tieu thang hien tai:', error)
    return []
  }
}

