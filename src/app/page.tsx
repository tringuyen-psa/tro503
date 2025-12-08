'use client'

import { useState, useEffect } from 'react'
import NhapChiTieuForm from '@/components/forms/NhapChiTieuForm'
import Navigation from '@/components/Navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import EditChiTieuDialog from '@/components/EditChiTieuDialog'
import { createChiTieu, getChiTieuThangHienTai, initializeThanhVien, deleteChiTieu } from '@/lib/actions'
import { ChiTieuItem, getThanhVienColor } from '@/types'

export default function HomePage() {
  const [lichSu, setLichSu] = useState<ChiTieuItem[]>([])
  const [success, setSuccess] = useState('')

  // For edit/delete functionality
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    initializeData()
  }, [])

  const initializeData = async () => {
    await initializeThanhVien()
    const data = await getChiTieuThangHienTai()
    setLichSu(data)
  }

  const handleSubmit = async (data: any) => {
    setSuccess('')

    try {
      const result = await createChiTieu(data)

      if (result.success) {
        setSuccess('Đã lưu khoản chi tiêu thành công!')
        // Refresh lich su (chi tiêu gần đây)
        const newLichSu = await getChiTieuThangHienTai()
        setLichSu(newLichSu)

        // Refresh chi tieu thang hien tai (tất cả chi tiêu)
        setTimeout(() => {
          if (typeof window !== 'undefined' && (window as any).refreshChiTieuThangHienTai) {
            (window as any).refreshChiTieuThangHienTai()
          }
        }, 100)
      } else {
        alert(result.error)
      }
    } catch (error) {
      alert('Có lỗi xảy ra, vui lòng thử lại!')
    }
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('vi-VN')
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN').format(amount)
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
    //     const newLichSu = await getChiTieuThangHienTai()
    //     setLichSu(newLichSu)

    //     // Refresh chi tieu thang hien tai component
    //     setTimeout(() => {
    //       if (typeof window !== 'undefined' && (window as any).refreshChiTieuThangHienTai) {
    //         (window as any).refreshChiTieuThangHienTai()
    //       }
    //     }, 100)
    //   } else {
    //     alert(result.error || 'Không thể xóa khoản chi tiêu')
    //   }
    // } catch (error) {
    //   alert('Có lỗi xảy ra, vui lòng thử lại')
    // }
  }

  const handleEditSuccess = () => {
    // Reload data
    initializeData()

    // Refresh chi tieu thang hien tai component
    setTimeout(() => {
      if (typeof window !== 'undefined' && (window as any).refreshChiTieuThangHienTai) {
        (window as any).refreshChiTieuThangHienTai()
      }
    }, 100)
  }

  const tongTien = lichSu.reduce((sum, item) => sum + item.tongTien, 0)

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        <Navigation />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="space-y-6">
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
                {success}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <NhapChiTieuForm onSubmit={handleSubmit} />
              </div>

              <div>
                <Card>
                  <CardHeader>
                    <CardTitle>Chi Tiêu Tháng Hiện Tại</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {/* Thống kê nhanh */}
                    <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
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
                    {lichSu.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-gray-500">Chưa có khoản chi tiêu nào trong tháng này</p>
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
              </div>
            </div>

            {/* ChiTieuThangHienTai component hidden to avoid duplicate display
                since current month expenses are already shown in the main table above */}
            {/* <ChiTieuThangHienTai /> */}
          </div>
        </main>
      </div>

      {/* Edit Dialog */}
      <EditChiTieuDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        chiTieuId={editingId}
        onSuccess={handleEditSuccess}
      />
    </>
  )
}
