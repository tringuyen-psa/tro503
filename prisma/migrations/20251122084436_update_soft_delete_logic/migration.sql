/*
  Warnings:

  - Made the column `thang` on table `quan_ly_chi_tieu` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "quan_ly_chi_tieu" ALTER COLUMN "thang" SET NOT NULL;
