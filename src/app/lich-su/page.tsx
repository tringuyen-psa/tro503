'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import Navigation from '@/components/Navigation'
import EditChiTieuDialog from '@/components/EditChiTieuDialog'
import { getLichSuChiTieu, getDanhSachThang, deleteChiTieu, getThangHienTai } from '@/lib/actions'
import { ChiTieuItem, getThanhVienColor } from '@/types'
import { THANH_VIEN } from '@/types'

export default function LichSuPage() {
  const [lichSu, setLichSu] = useState<ChiTieuItem[]>([])
  const [danhSachThang, setDanhSachThang] = useState<any[]>([])
  const [thangHienTai, setThangHienTai] = useState<string>('')
  const [filters, setFilters] = useState({
    nguoiChi: 'all',
    nguoiTieu: 'all',
    tuNgay: '',
    denNgay: ''
  })
  const [loading, setLoading] = useState(false)

  // For edit/delete functionality
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    loadInitialData()
  }, [])

  useEffect(() => {
    if (thangHienTai) {
      loadLichSu()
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

  
  const loadLichSu = async () => {
    if (!thangHienTai) return

    setLoading(true)
    try {
      const filterData = {
        nguoiChi: filters.nguoiChi && filters.nguoiChi !== 'all' ? filters.nguoiChi : undefined,
        nguoiTieu: filters.nguoiTieu && filters.nguoiTieu !== 'all' ? filters.nguoiTieu : undefined,
        tuNgay: filters.tuNgay ? new Date(filters.tuNgay) : undefined,
        denNgay: filters.denNgay ? new Date(filters.denNgay) : undefined
      }

      const data = await getLichSuChiTieu(thangHienTai, filterData)
      setLichSu(data)
    } catch (error) {
      console.error('Error loading lich su:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleThangChange = (thang: string) => {
    setThangHienTai(thang)
  }

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  useEffect(() => {
    loadLichSu()
  }, [filters])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN').format(amount)
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('vi-VN')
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
    //     loadLichSu()
    //   } else {
    //     alert(result.error || 'Không thể xóa khoản chi tiêu')
    //   }
    // } catch (error) {
    //   alert('Có lỗi xảy ra, vui lòng thử lại')
    // }
  }

  const handleEditSuccess = () => {
    // Reload data
    loadLichSu()
  }

  // Optimize expensive calculation with useMemo
  const tongTien = useMemo(() => {
    return lichSu.reduce((sum, item) => sum + item.tongTien, 0)
  }, [lichSu])

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold">Lịch Sử Chi Tiêu</h1>
            <Select value={thangHienTai} onValueChange={setThangHienTai}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {danhSachThang.map((thang) => (
                  <SelectItem key={thang.thang} value={thang.thang}>
                    {thang.thang}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

      {/* Bảng lịch sử với bộ lọc tích hợp */}
      <Card>
        <CardHeader>
          <CardTitle>Chi Tiết Chi Tiêu</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Bộ lọc tích hợp */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-2">Người chi</label>
              <Select value={filters.nguoiChi} onValueChange={(value) => handleFilterChange('nguoiChi', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {THANH_VIEN.map((nguoi) => (
                    <SelectItem key={nguoi} value={nguoi}>{nguoi}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Người tiêu</label>
              <Select value={filters.nguoiTieu} onValueChange={(value) => handleFilterChange('nguoiTieu', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Tất cả" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {THANH_VIEN.map((nguoi) => (
                    <SelectItem key={nguoi} value={nguoi}>{nguoi}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Từ ngày</label>
              <Input
                type="date"
                value={filters.tuNgay}
                onChange={(e) => handleFilterChange('tuNgay', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Đến ngày</label>
              <Input
                type="date"
                value={filters.denNgay}
                onChange={(e) => handleFilterChange('denNgay', e.target.value)}
              />
            </div>
          </div>

  
          {/* Thống kê */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {lichSu.length}
              </div>
              <p className="text-sm text-gray-600">Khoản chi tiêu</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(tongTien)}đ
              </div>
              <p className="text-sm text-gray-600">Tổng tiền</p>
            </div>
            {/* <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {lichSu.length > 0 ? formatCurrency(Math.round(tongTien / lichSu.length)) : '0'}đ
              </div>
              <p className="text-sm text-gray-600">Trung bình/khoản</p>
            </div> */}
          </div>

          {/* Bảng dữ liệu */}
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : lichSu.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Không tìm thấy khoản chi tiêu nào</p>
              <p className="text-sm text-gray-400 mt-2">
                Thử thay đổi bộ lọc hoặc chọn tháng khác
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tên khoản chi</TableHead>
                    <TableHead>Người chi</TableHead>
                    <TableHead>Người tiêu</TableHead>
                    <TableHead className="text-right">Tổng tiền</TableHead>
                    <TableHead className="text-right">Tiền/người</TableHead>
                    <TableHead>Ngày chi</TableHead>
                    <TableHead className="text-center">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lichSu.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.tenKhoanChi}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getThanhVienColor(item.nguoiChi)}`}>
                          {item.nguoiChi}
                        </span>
                      </TableCell>
                      <TableCell>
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
                      <TableCell className={`text-right font-semibold ${item.tongTien >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(item.tongTien)}đ
                      </TableCell>
                      <TableCell className={`text-right ${item.tienMoiNguoi >= 0 ? '' : 'text-red-600'}`}>
                        {formatCurrency(item.tienMoiNguoi)}đ
                      </TableCell>
                      <TableCell>{formatDate(item.ngayChi)}</TableCell>
                      <TableCell className="text-center">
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
    </>
  )
}