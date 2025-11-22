'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { THANH_VIEN } from '@/types'

interface NhapChiTieuFormProps {
  onSubmit: (data: any) => void
}

export default function NhapChiTieuForm({ onSubmit }: NhapChiTieuFormProps) {
  const [formData, setFormData] = useState({
    tenKhoanChi: '',
    tongTien: '',
    nguoiChi: '',
    nguoiTieu: [] as string[],
    ngayChi: new Date().toISOString().split('T')[0]
  })

  const [selectAll, setSelectAll] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.tenKhoanChi || !formData.tongTien || !formData.nguoiChi || formData.nguoiTieu.length === 0) {
      alert('Vui lòng điền đầy đủ thông tin!')
      return
    }

    const tongTien = parseFloat(formData.tongTien)
    const tienMoiNguoi = tongTien / formData.nguoiTieu.length

    onSubmit({
      ...formData,
      tongTien,
      tienMoiNguoi,
      ngayChi: new Date(formData.ngayChi)
    })

    // Reset form
    setFormData({
      tenKhoanChi: '',
      tongTien: '',
      nguoiChi: '',
      nguoiTieu: [],
      ngayChi: new Date().toISOString().split('T')[0]
    })
    setSelectAll(false)
  }

  const handleNguoiTieuChange = (nguoi: string, checked: boolean) => {
    if (checked) {
      setFormData(prev => ({
        ...prev,
        nguoiTieu: [...prev.nguoiTieu, nguoi]
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        nguoiTieu: prev.nguoiTieu.filter(n => n !== nguoi)
      }))
    }
  }

  const handleSelectAllChange = (checked: boolean) => {
    setSelectAll(checked)
    setFormData(prev => ({
      ...prev,
      nguoiTieu: checked ? [...THANH_VIEN] : []
    }))
  }

  const tienMoiNguoi = formData.tongTien && formData.nguoiTieu.length > 0
    ? (parseFloat(formData.tongTien) / formData.nguoiTieu.length).toFixed(0)
    : '0'

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Nhập Chi Tiêu Nhanh</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Tên khoản chi</label>
              <Input
                placeholder="Ví dụ: Đi chợ, Tiền nước..."
                value={formData.tenKhoanChi}
                onChange={(e) => setFormData(prev => ({ ...prev, tenKhoanChi: e.target.value }))}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Tổng tiền (VNĐ)</label>
              <Input
                type="number"
                placeholder="Nhập số tiền (có thể âm)"
                value={formData.tongTien}
                onChange={(e) => {
                  const value = e.target.value
                  // Cho phép nhập số âm và dương
                  if (value === '' || !isNaN(parseFloat(value))) {
                    setFormData(prev => ({ ...prev, tongTien: value }))
                  }
                }}
                required
                step="1000"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Người chi</label>
              <Select value={formData.nguoiChi} onValueChange={(value) => setFormData(prev => ({ ...prev, nguoiChi: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn người chi tiền" />
                </SelectTrigger>
                <SelectContent>
                  {THANH_VIEN.map((nguoi) => (
                    <SelectItem key={nguoi} value={nguoi}>{nguoi}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Ngày chi</label>
              <Input
                type="date"
                value={formData.ngayChi}
                onChange={(e) => setFormData(prev => ({ ...prev, ngayChi: e.target.value }))}
                required
              />
            </div>
          </div>

          <div>
            <div className="flex items-center space-x-2 mb-3">
              <Checkbox
                id="selectAll"
                checked={selectAll}
                onCheckedChange={handleSelectAllChange}
              />
              <label htmlFor="selectAll" className="text-sm font-medium">
                Chọn tất cả (5 người)
              </label>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {THANH_VIEN.map((nguoi) => (
                <div key={nguoi} className="flex items-center space-x-2">
                  <Checkbox
                    id={nguoi}
                    checked={formData.nguoiTieu.includes(nguoi)}
                    onCheckedChange={(checked) => handleNguoiTieuChange(nguoi, checked as boolean)}
                  />
                  <label htmlFor={nguoi} className="text-sm">
                    {nguoi}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {formData.tongTien && formData.nguoiTieu.length > 0 && (
            <div className={`p-4 rounded-lg ${parseFloat(formData.tongTien) >= 0 ? 'bg-blue-50' : 'bg-red-50'}`}>
              <p className={`text-sm font-medium ${parseFloat(formData.tongTien) >= 0 ? 'text-blue-900' : 'text-red-900'}`}>
                Tiền mỗi người: <span className="text-lg font-bold">{new Intl.NumberFormat('vi-VN').format(parseInt(tienMoiNguoi))} VNĐ</span>
              </p>
              <p className={`text-xs ${parseFloat(formData.tongTien) >= 0 ? 'text-blue-700' : 'text-red-700'} mt-1`}>
                {formData.tongTien} ÷ {formData.nguoiTieu.length} người = {tienMoiNguoi} VNĐ/người
              </p>
            </div>
          )}

          <Button type="submit" className="w-full">
            Lưu Chi Tiêu
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}