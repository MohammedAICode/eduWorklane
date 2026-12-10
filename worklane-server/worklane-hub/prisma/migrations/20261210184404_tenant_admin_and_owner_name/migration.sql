/*
  Warnings:

  - Added the required column `adminEmail` to the `tenants` table without a default value. This is not possible if the table is not empty.
  - Added the required column `adminName` to the `tenants` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "platform_users" ADD COLUMN     "fullName" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "tenants" ADD COLUMN     "adminEmail" TEXT NOT NULL,
ADD COLUMN     "adminName" TEXT NOT NULL,
ADD COLUMN     "adminPhone" TEXT;

-- CreateIndex
CREATE INDEX "tenants_status_idx" ON "tenants"("status");
