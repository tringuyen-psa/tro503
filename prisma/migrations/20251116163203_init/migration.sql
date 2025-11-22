-- CreateTable
CREATE TABLE "thanh_vien" (
    "id" SERIAL NOT NULL,
    "ten" TEXT NOT NULL,
    "trangThai" TEXT NOT NULL DEFAULT 'hoat_dong',
    "ngayTao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "thanh_vien_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quan_ly_thang" (
    "id" SERIAL NOT NULL,
    "thang" TEXT NOT NULL,
    "trangThai" TEXT NOT NULL DEFAULT 'hoat_dong',
    "ngayTao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quan_ly_thang_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quan_ly_chi_tieu" (
    "id" SERIAL NOT NULL,
    "thangId" INTEGER NOT NULL,
    "tenKhoanChi" TEXT NOT NULL,
    "tongTien" DECIMAL(10,2) NOT NULL,
    "nguoiChi" TEXT NOT NULL,
    "tienMoiNguoi" DECIMAL(10,2) NOT NULL,
    "nguoiTieu" TEXT[],
    "ngayChi" DATE NOT NULL,
    "ngayTao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "trangThai" TEXT NOT NULL DEFAULT 'hoan_thanh',

    CONSTRAINT "quan_ly_chi_tieu_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "thanh_vien_ten_key" ON "thanh_vien"("ten");

-- CreateIndex
CREATE UNIQUE INDEX "quan_ly_thang_thang_key" ON "quan_ly_thang"("thang");

-- AddForeignKey
ALTER TABLE "quan_ly_chi_tieu" ADD CONSTRAINT "quan_ly_chi_tieu_thangId_fkey" FOREIGN KEY ("thangId") REFERENCES "quan_ly_thang"("id") ON DELETE CASCADE ON UPDATE CASCADE;
