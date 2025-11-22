'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Navigation from '@/components/Navigation'
import { getThangHienTai, getDanhSachThang, updateThangDangChiTieu } from '@/lib/actions'

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  // Admin data
  const [thangHienTai, setThangHienTai] = useState<any>(null)
  const [danhSachThang, setDanhSachThang] = useState<any[]>([])
  const [newThang, setNewThang] = useState('')

  useEffect(() => {
    if (isAuthenticated) {
      loadData()
    }
  }, [isAuthenticated])

  const loadData = async () => {
    try {
      const [thangData, danhSachData] = await Promise.all([
        getThangHienTai(),
        getDanhSachThang()
      ])
      setThangHienTai(thangData)
      setDanhSachThang(danhSachData)
    } catch (error) {
      console.error('Error loading data:', error)
    }
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password === 'okeadmin') {
      setIsAuthenticated(true)
      setSuccess('Đăng nhập thành công!')
      setTimeout(() => setSuccess(''), 3000)
    } else {
      setError('Mật khẩu không đúng!')
      setPassword('')
    }
  }

  const handleUpdateThang = async () => {
    if (!newThang) {
      alert('Vui lòng nhập tháng (định dạng YYYY-MM)')
      return
    }

    const regex = /^\d{4}-\d{2}$/
    if (!regex.test(newThang)) {
      alert('Tháng phải có định dạng YYYY-MM (ví dụ: 2025-11)')
      return
    }

    setLoading(true)
    try {
      const result = await updateThangDangChiTieu(newThang)
      if (result.success) {
        setSuccess(`Đã cập nhật tháng đang chi tiêu thành: ${newThang}`)
        setNewThang('')
        loadData()
      } else {
        alert(result.error)
      }
    } catch (error) {
      alert('Có lỗi xảy ra, vui lòng thử lại!')
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Admin Login</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Input
                  type="password"
                  placeholder="Nhập mật khẩu admin"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full"
                />
              </div>
              {error && (
                <div className="text-red-600 text-sm text-center">{error}</div>
              )}
              {success && (
                <div className="text-green-600 text-sm text-center">{success}</div>
              )}
              <Button type="submit" className="w-full">
                Đăng nhập
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold">Admin Panel</h1>
          <Button
            variant="outline"
            onClick={() => setIsAuthenticated(false)}
            className="text-sm"
          >
            Đăng xuất
          </Button>
        </div>
        <div className="space-y-6">
          {success && (
            <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
              {success}
            </div>
          )}

          {/* Thông tin tháng hiện tại */}
          <Card>
            <CardHeader>
              <CardTitle>Tháng Đang Chi Tiêu Hiện Tại</CardTitle>
            </CardHeader>
            <CardContent>
              {thangHienTai ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold text-blue-600">
                      {thangHienTai.thang_dang_chi_tieu}
                    </p>
                    <p className="text-sm text-gray-500">
                      Cập nhật lần cuối: {new Date(thangHienTai.ngay_cap_nhat).toLocaleString('vi-VN')}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                      Đang hoạt động
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">Chưa có tháng nào được thiết lập</p>
              )}
            </CardContent>
          </Card>

          {/* Cập nhật tháng */}
          <Card>
            <CardHeader>
              <CardTitle>Cập Nhật Tháng Đang Chi Tiêu</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-4">
                <div className="flex-1">
                  <Input
                    placeholder="Nhập tháng mới (YYYY-MM) - Ví dụ: 2025-12"
                    value={newThang}
                    onChange={(e) => setNewThang(e.target.value)}
                  />
                </div>
                <Button
                  onClick={handleUpdateThang}
                  disabled={loading}
                  className="whitespace-nowrap"
                >
                  {loading ? 'Đang xử lý...' : 'Cập nhật tháng'}
                </Button>
              </div>
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-semibold text-yellow-800 mb-2">⚠️ Lưu ý quan trọng:</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Khi đổi tháng, tất cả chi tiêu mới sẽ được lưu theo tháng mới</li>
                  <li>• Chi tiêu cũ vẫn được giữ lại để xem lịch sử và thống kê</li>
                  <li>• Định dạng phải là YYYY-MM (ví dụ: 2025-12, 2026-01)</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Danh sách các tháng */}
          <Card>
            <CardHeader>
              <CardTitle>Các Tháng Đã Có Chi Tiêu</CardTitle>
            </CardHeader>
            <CardContent>
              {danhSachThang.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Chưa có chi tiêu nào</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {danhSachThang.map((item, index) => (
                    <div key={index} className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-lg">{item.thang}</p>
                          <p className="text-sm text-gray-600">{item.soKhoan} khoản chi tiêu</p>
                        </div>
                        {thangHienTai && item.thang === thangHienTai.thang_dang_chi_tieu && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Hiện tại
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}