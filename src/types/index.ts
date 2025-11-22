export interface ChiTieuForm {
  tenKhoanChi: string
  tongTien: number
  nguoiChi: string
  nguoiTieu: string[]
  ngayChi: Date
}

export interface ThongKeThang {
  thanhVien: string
  tongTienChi: number
  tongTienTieu: number
  soDu: number
}

export interface ChiTieuItem {
  id: string
  tenKhoanChi: string
  tongTien: number
  nguoiChi: string
  tienMoiNguoi: number
  nguoiTieu: string[]
  ngayChi: Date
  trangThai: string
}

export const THANH_VIEN = ['Trí', 'Long', 'Đức', 'Toàn', 'Đạt']

export const THANH_VIEN_COLORS = {
  'Trí': 'bg-blue-100 text-blue-800',
  'Long': 'bg-green-100 text-green-800',
  'Đức': 'bg-purple-100 text-purple-800',
  'Toàn': 'bg-orange-100 text-orange-800',
  'Đạt': 'bg-pink-100 text-pink-800'
} as const

export const getThanhVienColor = (ten: string) => {
  return THANH_VIEN_COLORS[ten as keyof typeof THANH_VIEN_COLORS] || 'bg-gray-100 text-gray-800'
}