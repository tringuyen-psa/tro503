'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { updateChiTieu, getChiTieuById } from '@/lib/actions'
import { THANH_VIEN, getThanhVienColor } from '@/types'

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('vi-VN').format(amount)
}

const calculateTienMoiNguoi = (tongTien: number, soNguoiTieu: number) => {
  return soNguoiTieu > 0 ? Math.round(tongTien / soNguoiTieu) : 0
}

interface EditChiTieuDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  chiTieuId: string | null
  onSuccess: () => void
}

export default function EditChiTieuDialog({ open, onOpenChange, chiTieuId, onSuccess }: EditChiTieuDialogProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    tenKhoanChi: '',
    tongTien: 0,
    nguoiChi: '',
    nguoiTieu: [] as string[],
    ngayChi: '',
    // Auto-calculated based on tongTien and nguoiTieu length
  })

  useEffect(() => {
    if (open && chiTieuId) {
      loadChiTieu()
    }
  }, [open, chiTieuId])

  const loadChiTieu = async () => {
    if (!chiTieuId) return

    setLoading(true)
    try {
      const data = await getChiTieuById(chiTieuId)
      if (data) {
        setFormData({
          tenKhoanChi: data.tenKhoanChi,
          tongTien: data.tongTien,
          nguoiChi: data.nguoiChi,
          nguoiTieu: data.nguoiTieu,
          ngayChi: new Date(data.ngayChi).toISOString().split('T')[0]
        })
      }
    } catch (error) {
      console.error('Error loading chi tieu:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chiTieuId) return

    // Validate that there are people selected
    if (formData.nguoiTieu.length === 0) {
      alert('Vui lòng chọn ít nhất một người tiêu')
      return
    }

    setLoading(true)
    try {
      // Calculate tienMoiNguoi automatically using the helper function
      const tienMoiNguoi = calculateTienMoiNguoi(formData.tongTien, formData.nguoiTieu.length)

      const result = await updateChiTieu(chiTieuId, {
        ...formData,
        ngayChi: new Date(formData.ngayChi),
        tienMoiNguoi: tienMoiNguoi
      })

      if (result.success) {
        onOpenChange(false)
        onSuccess()
      } else {
        alert(result.error || 'Có lỗi xảy ra, vui lòng thử lại')
      }
    } catch (error) {
      alert('Có lỗi xảy ra, vui lòng thử lại')
    } finally {
      setLoading(false)
    }
  }

  const handleNguoiTieuChange = (thanhVien: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      nguoiTieu: checked
        ? [...prev.nguoiTieu, thanhVien]
        : prev.nguoiTieu.filter(t => t !== thanhVien)
    }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Chỉnh sửa khoản chi tiêu</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="tenKhoanChi">Tên khoản chi</Label>
            <Input
              id="tenKhoanChi"
              value={formData.tenKhoanChi}
              onChange={(e) => setFormData(prev => ({ ...prev, tenKhoanChi: e.target.value }))}
              required
            />
          </div>

          <div>
            <Label htmlFor="tongTien">Tổng tiền (VNĐ)</Label>
            <Input
              id="tongTien"
              type="number"
              step="0.01"
              value={formData.tongTien}
              onChange={(e) => setFormData(prev => ({ ...prev, tongTien: Number(e.target.value) }))}
              required
            />
          </div>

          <div>
            <Label htmlFor="nguoiChi">Người chi</Label>
            <Select value={formData.nguoiChi} onValueChange={(value) => setFormData(prev => ({ ...prev, nguoiChi: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn người chi" />
              </SelectTrigger>
              <SelectContent>
                {THANH_VIEN.map((thanhVien) => (
                  <SelectItem key={thanhVien} value={thanhVien}>
                    {thanhVien}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="ngayChi">Ngày chi</Label>
            <Input
              id="ngayChi"
              type="date"
              value={formData.ngayChi}
              onChange={(e) => setFormData(prev => ({ ...prev, ngayChi: e.target.value }))}
              required
            />
          </div>

          <div>
            <Label>Người tiêu</Label>
            <div className="space-y-2 mt-2">
              {THANH_VIEN.map((thanhVien) => (
                <div key={thanhVien} className="flex items-center space-x-2">
                  <Checkbox
                    id={`nguoiTieu-${thanhVien}`}
                    checked={formData.nguoiTieu.includes(thanhVien)}
                    onCheckedChange={(checked) => handleNguoiTieuChange(thanhVien, checked as boolean)}
                  />
                  <Label
                    htmlFor={`nguoiTieu-${thanhVien}`}
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getThanhVienColor(thanhVien)}`}
                  >
                    {thanhVien}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label>Tiền mỗi người (VNĐ)</Label>
            <div className="bg-gray-50 border rounded-md p-3 mt-2">
              <div className="text-lg font-semibold text-blue-600">
                {formatCurrency(calculateTienMoiNguoi(formData.tongTien, formData.nguoiTieu.length))}đ
              </div>
              {formData.nguoiTieu.length > 0 && (
                <div className="mt-1">
                  <p className="text-sm text-gray-600">
                    {formatCurrency(formData.tongTien)} ÷ {formData.nguoiTieu.length} người = {formatCurrency(calculateTienMoiNguoi(formData.tongTien, formData.nguoiTieu.length))}/người
                  </p>
                  <p className="text-sm font-medium text-gray-700">
                    Tổng: {formatCurrency(formData.tongTien)}đ
                  </p>
                </div>
              )}
              {formData.nguoiTieu.length === 0 && (
                <p className="text-sm text-amber-600">
                  Vui lòng chọn người tiêu để tính tiền mỗi người
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}