'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import EditChiTieuDialog from '@/components/EditChiTieuDialog'
import { getChiTieuThangHienTai, getThangHienTai, deleteChiTieu } from '@/lib/actions'
import { ChiTieuItem, getThanhVienColor } from '@/types'

function ChiTieuThangHienTaiComponent() {
    const [chiTieuList, setChiTieuList] = useState<ChiTieuItem[]>([])
    const [thangHienTai, setThangHienTai] = useState<string>('')
    const [loading, setLoading] = useState(false)

    // For edit/delete functionality
    const [editDialogOpen, setEditDialogOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)

    const loadData = async () => {
        setLoading(true)
        try {
            const [chiTieuData, thangData] = await Promise.all([
                getChiTieuThangHienTai(),
                getThangHienTai()
            ])

            setChiTieuList(chiTieuData)
            if (thangData) {
                setThangHienTai(thangData.thang_dang_chi_tieu)
            }
        } catch (error) {
            console.error('Error loading data:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    // Expose refresh function using useEffect to avoid hydration mismatch
    useEffect(() => {
        if (typeof window !== 'undefined') {
            (window as any).refreshChiTieuThangHienTai = loadData
        }
        // Cleanup function
        return () => {
            if (typeof window !== 'undefined') {
                delete (window as any).refreshChiTieuThangHienTai
            }
        }
    }, [loadData])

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
        //     loadData()
        //   } else {
        //     alert(result.error || 'Không thể xóa khoản chi tiêu')
        //   }
        // } catch (error) {
        //   alert('Có lỗi xảy ra, vui lòng thử lại')
        // }
    }

    const handleEditSuccess = () => {
        // Reload data
        loadData()
    }

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString('vi-VN')
    }

    // Optimize expensive calculations with useMemo
    const tongTien = useMemo(() => {
        return chiTieuList.reduce((sum, item) => sum + item.tongTien, 0)
    }, [chiTieuList])

    const trungBinh = useMemo(() => {
        return chiTieuList.length > 0 ? Math.round(Math.abs(tongTien) / chiTieuList.length) : 0
    }, [chiTieuList.length, tongTien])

    return (
        <>
            <Card className="w-full">
                <CardHeader>
                    <CardTitle className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <span className="text-lg sm:text-xl">Tất cả chi tiêu tháng {thangHienTai}</span>
                        <span className="text-sm font-normal text-gray-500">
                            {chiTieuList.length} khoản
                        </span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                        </div>
                    ) : chiTieuList.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-gray-500">Chưa có khoản chi tiêu nào trong tháng {thangHienTai}</p>
                            <p className="text-sm text-gray-400 mt-2">
                                Hãy thêm khoản chi tiêu đầu tiên!
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {/* Tổng quan */}
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                                    <div>
                                        <div className="text-lg font-semibold text-blue-600">
                                            {chiTieuList.length}
                                        </div>
                                        <p className="text-sm text-gray-600">Khoản chi tiêu</p>
                                    </div>
                                    <div>
                                        <div className={`text-lg font-semibold ${tongTien >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {formatCurrency(tongTien)}đ
                                        </div>
                                        <p className="text-sm text-gray-600">Tổng tiền</p>
                                    </div>
                                    <div>
                                        <div className="text-lg font-semibold text-orange-600">
                                            {formatCurrency(trungBinh)}đ
                                        </div>
                                        <p className="text-sm text-gray-600">Trung bình/khoản</p>
                                    </div>
                                </div>
                            </div>

                            {/* Bảng chi tiết - Desktop View */}
                            <div className="hidden lg:block overflow-x-auto">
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
                                        {chiTieuList.map((item) => (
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

                            {/* Mobile Card View */}
                            <div className="lg:hidden space-y-3">
                                {chiTieuList.map((item) => (
                                    <Card key={item.id} className="p-4">
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-start">
                                                <h3 className="font-semibold text-lg">{item.tenKhoanChi}</h3>
                                                <div className={`text-lg font-bold ${item.tongTien >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                    {formatCurrency(item.tongTien)}đ
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm text-gray-600">Người chi:</span>
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getThanhVienColor(item.nguoiChi)}`}>
                                                        {item.nguoiChi}
                                                    </span>
                                                </div>

                                                <div className="space-y-1">
                                                    <span className="text-sm text-gray-600">Người tiêu:</span>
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
                                                </div>

                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm text-gray-600">Tiền/người:</span>
                                                    <span className={`font-medium ${item.tienMoiNguoi >= 0 ? 'text-gray-900' : 'text-red-600'}`}>
                                                        {formatCurrency(item.tienMoiNguoi)}đ
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm text-gray-600">Ngày chi:</span>
                                                    <span className="text-sm">{formatDate(item.ngayChi)}</span>
                                                </div>

                                                <div className="flex items-center justify-between pt-3 border-t">
                                                    <span className="text-sm text-gray-600">Thao tác:</span>
                                                    <div className="flex space-x-2">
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
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
            <EditChiTieuDialog
                open={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                chiTieuId={editingId}
                onSuccess={handleEditSuccess}
            />
        </>
    )
}

// Wrap component with React.memo for performance optimization
const ChiTieuThangHienTai = React.memo(ChiTieuThangHienTaiComponent)
ChiTieuThangHienTai.displayName = 'ChiTieuThangHienTai'

export default ChiTieuThangHienTai