-- AlterTable
ALTER TABLE "Client" ADD COLUMN     "money" DOUBLE PRECISION;

-- CreateTable
CREATE TABLE "Despesa" (
    "id" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "valor" DOUBLE PRECISION NOT NULL,
    "data" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "admId" TEXT NOT NULL,

    CONSTRAINT "Despesa_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Despesa" ADD CONSTRAINT "Despesa_admId_fkey" FOREIGN KEY ("admId") REFERENCES "ADM"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
