/*
  Warnings:

  - The primary key for the `quan_ly_chi_tieu` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `quan_ly_thang` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `thanh_vien` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - Changed the type of `id` on the `quan_ly_chi_tieu` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `quan_ly_thang` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `thanh_vien` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "quan_ly_chi_tieu" DROP CONSTRAINT "quan_ly_chi_tieu_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
ADD CONSTRAINT "quan_ly_chi_tieu_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "quan_ly_thang" DROP CONSTRAINT "quan_ly_thang_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
ADD CONSTRAINT "quan_ly_thang_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "thanh_vien" DROP CONSTRAINT "thanh_vien_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
ADD CONSTRAINT "thanh_vien_pkey" PRIMARY KEY ("id");

-- CreateIndex
CREATE INDEX "quan_ly_chi_tieu_thang_idx" ON "quan_ly_chi_tieu"("thang");

-- CreateIndex
CREATE INDEX "quan_ly_chi_tieu_ngayChi_idx" ON "quan_ly_chi_tieu"("ngayChi");

-- CreateIndex
CREATE INDEX "quan_ly_chi_tieu_trangThai_idx" ON "quan_ly_chi_tieu"("trangThai");

-- CreateIndex
CREATE INDEX "quan_ly_chi_tieu_thang_trangThai_idx" ON "quan_ly_chi_tieu"("thang", "trangThai");

-- CreateIndex
CREATE INDEX "quan_ly_chi_tieu_nguoiChi_thang_idx" ON "quan_ly_chi_tieu"("nguoiChi", "thang");
