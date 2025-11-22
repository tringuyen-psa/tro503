/*
  Warnings:

  - You are about to drop the column `thangId` on the `quan_ly_chi_tieu` table. All the data in the column will be lost.
  - You are about to drop the column `ngayTao` on the `quan_ly_thang` table. All the data in the column will be lost.
  - You are about to drop the column `thang` on the `quan_ly_thang` table. All the data in the column will be lost.
  - You are about to drop the column `trangThai` on the `quan_ly_thang` table. All the data in the column will be lost.
  - Added the required column `thang` to the `quan_ly_chi_tieu` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "quan_ly_chi_tieu" DROP CONSTRAINT "quan_ly_chi_tieu_thangId_fkey";

-- DropIndex
DROP INDEX "quan_ly_thang_thang_key";

-- AlterTable
ALTER TABLE "quan_ly_chi_tieu" DROP COLUMN "thangId",
ADD COLUMN     "thang" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "quan_ly_thang" DROP COLUMN "ngayTao",
DROP COLUMN "thang",
DROP COLUMN "trangThai",
ADD COLUMN     "ngay_cap_nhat" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "thang_dang_chi_tieu" TEXT NOT NULL DEFAULT '2025-11';
