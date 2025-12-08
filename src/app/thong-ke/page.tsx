'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import Navigation from '@/components/Navigation'
import EditChiTieuDialog from '@/components/EditChiTieuDialog'
import { getThongKeThang, getDanhSachThang, getLichSuChiTieu, deleteChiTieu, getThangHienTai } from '@/lib/actions'
import { ThongKeThang, ChiTieuItem, getThanhVienColor } from '@/types'

export default function ThongKePage() {
  const [thongKe, setThongKe] = useState<ThongKeThang[]>([])
  const [danhSachThang, setDanhSachThang] = useState<any[]>([])
  const [thangHienTai, setThangHienTai] = useState<string>('')
  const [loading, setLoading] = useState(false)

  // For expense details
  const [chiTieuDetails, setChiTieuDetails] = useState<ChiTieuItem[]>([])
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)

  useEffect(() => {
    loadInitialData()
  }, [])

  useEffect(() => {
    if (thangHienTai) {
      loadThongKe(thangHienTai)
      loadChiTieuDetails(thangHienTai)
    }
  }, [thangHienTai])

  const loadInitialData = async () => {
    try {
      const [danhSachThangData, thangHienTaiData] = await Promise.all([
        getDanhSachThang(),
        getThangHienTai()
      ])

      // Set active month from database or fallback to current month
      const activeMonth = thangHienTaiData?.thang_dang_chi_tieu || new Date().toISOString().slice(0, 7)

      // Ensure current month is always in the list
      const allMonths = danhSachThangData.some(thang => thang.thang === activeMonth)
        ? danhSachThangData
        : [{ thang: activeMonth, soKhoan: 0 }, ...danhSachThangData]

      setDanhSachThang(allMonths)
      setThangHienTai(activeMonth)
    } catch (error) {
      console.error('Error loading initial data:', error)
      // Fallback to current month if there's an error
      const fallbackMonth = new Date().toISOString().slice(0, 7)
      setThangHienTai(fallbackMonth)
      setDanhSachThang([{ thang: fallbackMonth, soKhoan: 0 }])
    }
  }

  
  const loadThongKe = async (thang: string) => {
    setLoading(true)
    try {
      const data = await getThongKeThang(thang)
      setThongKe(data)
    } catch (error) {
      console.error('Error loading thong ke:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleThangChange = (thang: string) => {
    setThangHienTai(thang)
  }

  const loadChiTieuDetails = async (thang: string) => {
    setDetailsLoading(true)
    try {
      const data = await getLichSuChiTieu(thang)
      setChiTieuDetails(data)
    } catch (error) {
      console.error('Error loading chi tieu details:', error)
    } finally {
      setDetailsLoading(false)
    }
  }

  const handleEdit = (id: string) => {
    setEditingId(id)
    setEditDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    // if (!confirm('Bạn có chắc chắn muốn xóa khoản chi tiêu này?')) {
    //   return
    // }

    // try {
    //   const result = await deleteChiTieu(id)
    //   if (result.success) {
    //     // Reload data
    //     loadThongKe(thangHienTai)
    //     loadChiTieuDetails(thangHienTai)
    //   } else {
    //     alert(result.error || 'Không thể xóa khoản chi tiêu')
    //   }
    // } catch (error) {
    //   alert('Có lỗi xảy ra, vui lòng thử lại')
    // }
  }

  const handleEditSuccess = () => {
    // Reload data
    loadThongKe(thangHienTai)
    loadChiTieuDetails(thangHienTai)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN').format(amount)
  }

  const roundToThousand = (amount: number) => {
    if (amount >= 0) {
      return Math.ceil(amount / 1000) * 1000
    } else {
      return -Math.ceil(Math.abs(amount) / 1000) * 1000
    }
  }

  const getSoDuColor = (soDu: number) => {
    if (soDu > 0) return 'text-green-600 font-semibold'
    if (soDu < 0) return 'text-red-600 font-semibold'
    return 'text-gray-600'
  }

  const getSoDuText = (soDu: number) => {
    if (soDu > 0) return `+${formatCurrency(roundToThousand(soDu))}đ (Được hoàn)`
    if (soDu < 0) return `${formatCurrency(roundToThousand(soDu))}đ (Cần đóng thêm)`
    return '0đ'
  }

  const tongTienChi = thongKe.reduce((sum, item) => sum + item.tongTienChi, 0)
  const tongTienTieu = thongKe.reduce((sum, item) => sum + item.tongTienTieu, 0)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <h1 className="text-2xl sm:text-3xl font-bold">Thống Kê Chi Tiêu</h1>
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium whitespace-nowrap">Tháng:</label>
              <Select value={thangHienTai} onValueChange={handleThangChange}>
                <SelectTrigger className="w-32 sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {danhSachThang.map((thang) => (
                    <SelectItem key={thang.thang} value={thang.thang}>
                      {thang.thang} ({thang.soKhoan} khoản)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

      {/* Tổng quan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Tổng tiền chi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(tongTienChi)}đ
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Tổng số tiền các thành viên đã chi
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Tổng tiền tiêu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {formatCurrency(tongTienTieu)}đ
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Tổng số tiền các thành viên đã tiêu
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Số dư tổng</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${roundToThousand(tongTienChi - tongTienTieu) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(roundToThousand(tongTienChi - tongTienTieu))}đ
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {roundToThousand(tongTienChi - tongTienTieu) >= 0 ? 'Thừa tiền' : 'Thiếu tiền'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Bảng thống kê chi tiết */}
      <Card>
        <CardHeader>
          <CardTitle>Chi Tiết Theo Từng Thành Viên</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="whitespace-nowrap">Thành viên</TableHead>
                    <TableHead className="text-right whitespace-nowrap">Đã chi</TableHead>
                    <TableHead className="text-right whitespace-nowrap">Đã tiêu</TableHead>
                    <TableHead className="text-right whitespace-nowrap">Số dư</TableHead>
                    <TableHead className="text-center whitespace-nowrap">Trạng thái</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {thongKe.map((item) => (
                    <TableRow key={item.thanhVien}>
                      <TableCell className="font-medium whitespace-nowrap">{item.thanhVien}</TableCell>
                      <TableCell className={`text-right font-semibold whitespace-nowrap ${item.tongTienChi >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                        {formatCurrency(item.tongTienChi)}đ
                      </TableCell>
                      <TableCell className={`text-right font-semibold whitespace-nowrap ${item.tongTienTieu >= 0 ? 'text-orange-600' : 'text-red-600'}`}>
                        {formatCurrency(item.tongTienTieu)}đ
                      </TableCell>
                      <TableCell className={`text-right whitespace-nowrap ${getSoDuColor(roundToThousand(item.soDu))}`}>
                        {getSoDuText(item.soDu)}
                      </TableCell>
                      <TableCell className="text-center whitespace-nowrap">
                        {roundToThousand(item.soDu) > 0 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Được hoàn tiền
                          </span>
                        )}
                        {roundToThousand(item.soDu) < 0 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Cần đóng thêm
                          </span>
                        )}
                        {roundToThousand(item.soDu) === 0 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            Hòa vốn
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Gợi ý thanh toán - Hidden for now */}
      {/*
      <Card>
        <CardHeader>
          <CardTitle>Gợi Ý Thanh Toán</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {thongKe
              .filter(item => item.soDu > 0)
              .map(nguoiDu => (
                <div key={nguoiDu.thanhVien} className="border rounded-lg p-4 bg-green-50">
                  <h4 className="font-semibold text-green-800 mb-3 text-lg">
                    {nguoiDu.thanhVien} được hoàn {formatCurrency(nguoiDu.soDu)}đ
                  </h4>
                  <p className="text-sm text-green-700 mb-3">
                    Những người cần trả tiền cho {nguoiDu.thanhVien}:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {thongKe
                      .filter(item => item.soDu < 0)
                      .map(nguoiNo => (
                        <div key={nguoiNo.thanhVien} className="text-sm bg-white rounded-lg p-3 border">
                          <div className="flex justify-between items-center">
                            <span className="font-medium">{nguoiNo.thanhVien}</span>
                            <span className="text-red-600 font-semibold">
                              {formatCurrency(Math.min(Math.abs(nguoiNo.soDu), nguoiDu.soDu))}đ
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            {thongKe.filter(item => item.soDu > 0).length === 0 && (
              <p className="text-gray-500 text-center py-4">
                Không có ai cần được hoàn tiền trong tháng này.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
      */}

      {/* Chi tiết từng khoản chi tiêu */}
      <Card>
        <CardHeader>
          <CardTitle>Chi Tiết Từng Khoản Chi Tiêu</CardTitle>
        </CardHeader>
        <CardContent>
          {detailsLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="whitespace-nowrap">Tên khoản chi</TableHead>
                    <TableHead className="whitespace-nowrap">Người chi</TableHead>
                    <TableHead className="whitespace-nowrap">Người tiêu</TableHead>
                    <TableHead className="text-right whitespace-nowrap">Tổng tiền</TableHead>
                    <TableHead className="text-right whitespace-nowrap">Tiền/người</TableHead>
                    <TableHead className="whitespace-nowrap">Ngày chi</TableHead>
                    <TableHead className="text-center whitespace-nowrap">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {chiTieuDetails.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium whitespace-nowrap">{item.tenKhoanChi}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getThanhVienColor(item.nguoiChi)}`}>
                          {item.nguoiChi}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <div className="flex flex-wrap gap-1">
                          {item.nguoiTieu.map((nguoi, index) => (
                            <span
                              key={index}
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getThanhVienColor(nguoi)}`}
                            >
                              {nguoi}
                            </span>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className={`text-right font-semibold whitespace-nowrap ${item.tongTien >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(item.tongTien)}đ
                      </TableCell>
                      <TableCell className={`text-right whitespace-nowrap ${item.tienMoiNguoi >= 0 ? '' : 'text-red-600'}`}>
                        {formatCurrency(item.tienMoiNguoi)}đ
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {new Date(item.ngayChi).toLocaleDateString('vi-VN')}
                      </TableCell>
                      <TableCell className="text-center whitespace-nowrap">
                        <div className="flex justify-center space-x-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(item.id)}
                            className="h-8 w-8 p-0"
                            title="Chỉnh sửa"
                          >
                            🔧
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(item.id)}
                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                            title="Xóa"
                          >
                            🗑️
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {chiTieuDetails.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Không có khoản chi tiêu nào trong tháng này.
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <EditChiTieuDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        chiTieuId={editingId}
        onSuccess={handleEditSuccess}
      />
        </div>
      </main>
    </div>
  )
}