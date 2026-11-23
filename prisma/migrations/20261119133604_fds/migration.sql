/*
  Warnings:

  - You are about to drop the column `vagaNumber` on the `Client` table. All the data in the column will be lost.
  - Added the required column `admId` to the `Client` table without a default value. This is not possible if the table is not empty.
  - Added the required column `password` to the `Client` table without a default value. This is not possible if the table is not empty.
  - Added the required column `admId` to the `Vagancie` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Client" DROP CONSTRAINT "Client_vagaNumber_fkey";

-- DropIndex
DROP INDEX "Client_vagaNumber_key";

-- AlterTable
ALTER TABLE "Client" DROP COLUMN "vagaNumber",
ADD COLUMN     "admId" TEXT NOT NULL,
ADD COLUMN     "password" TEXT NOT NULL,
ALTER COLUMN "cpf" DROP NOT NULL,
ALTER COLUMN "telefone" DROP NOT NULL,
ALTER COLUMN "modelo" DROP NOT NULL,
ALTER COLUMN "placa" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Vagancie" ADD COLUMN     "admId" TEXT NOT NULL,
ADD COLUMN     "clientId" TEXT;

-- CreateTable
CREATE TABLE "ADM" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "gainsTotal" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "monthlyEarnings" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "ADM_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reports" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "filters" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "admId" TEXT NOT NULL,

    CONSTRAINT "Reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ADM_email_key" ON "ADM"("email");

-- AddForeignKey
ALTER TABLE "Reports" ADD CONSTRAINT "Reports_admId_fkey" FOREIGN KEY ("admId") REFERENCES "ADM"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vagancie" ADD CONSTRAINT "Vagancie_admId_fkey" FOREIGN KEY ("admId") REFERENCES "ADM"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vagancie" ADD CONSTRAINT "Vagancie_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Client" ADD CONSTRAINT "Client_admId_fkey" FOREIGN KEY ("admId") REFERENCES "ADM"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
