'use client'

import { useState, useEffect } from 'react'
import NhapChiTieuForm from '@/components/forms/NhapChiTieuForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { createChiTieu, getLichSuChiTieu, initializeThanhVien } from '@/lib/actions'
import { ChiTieuItem } from '@/types'

export default function HomePage() {
  const [lichSu, setLichSu] = useState<ChiTieuItem[]>([])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  useEffect(() => {
    initializeData()
  }, [])

  const initializeData = async () => {
    await initializeThanhVien()
    const data = await getLichSuChiTieu()
    setLichSu(data)
  }

  const handleSubmit = async (data: any) => {
    setLoading(true)
    setSuccess('')

    try {
      const result = await createChiTieu(data)

      if (result.success) {
        setSuccess('Đã lưu khoản chi tiêu thành công!')
        // Refresh lich su
        const newLichSu = await getLichSuChiTieu()
        setLichSu(newLichSu)
      } else {
        alert(result.error)
      }
    } catch (error) {
      alert('Có lỗi xảy ra, vui lòng thử lại!')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('vi-VN')
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN').format(amount)
  }

  return (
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
              <CardTitle>Chi Tiêu Gần Đây</CardTitle>
            </CardHeader>
            <CardContent>
              {lichSu.length === 0 ? (
                <p className="text-gray-500 text-center py-4">Chưa có khoản chi tiêu nào</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {lichSu.slice(0, 5).map((item) => (
                    <div key={item.id} className="border rounded-lg p-3 bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-medium">{item.tenKhoanChi}</h4>
                          <p className="text-sm text-gray-600">
                            {item.nguoiChi} chi • {formatDate(item.ngayChi)}
                          </p>
                          <p className="text-xs text-gray-500">
                            Người tiêu: {item.nguoiTieu.join(', ')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-green-600">
                            {formatCurrency(item.tongTien)}đ
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatCurrency(item.tienMoiNguoi)}đ/người
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tất cả chi tiêu tháng này</CardTitle>
        </CardHeader>
        <CardContent>
          {lichSu.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Chưa có khoản chi tiêu nào trong tháng này</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên khoản chi</TableHead>
                  <TableHead>Người chi</TableHead>
                  <TableHead>Tổng tiền</TableHead>
                  <TableHead>Tiền mỗi người</TableHead>
                  <TableHead>Người tiêu</TableHead>
                  <TableHead>Ngày chi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lichSu.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.tenKhoanChi}</TableCell>
                    <TableCell>{item.nguoiChi}</TableCell>
                    <TableCell className="text-green-600 font-semibold">
                      {formatCurrency(item.tongTien)}đ
                    </TableCell>
                    <TableCell>{formatCurrency(item.tienMoiNguoi)}đ</TableCell>
                    <TableCell className="max-w-xs">
                      <div className="text-sm">
                        {item.nguoiTieu.join(', ')}
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(item.ngayChi)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}