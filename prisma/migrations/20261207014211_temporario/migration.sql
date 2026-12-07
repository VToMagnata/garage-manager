-- CreateTable
CREATE TABLE "Temporario" (
    "id" TEXT NOT NULL,
    "valor" DOUBLE PRECISION NOT NULL,
    "entrada" TEXT NOT NULL,
    "saida" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "placa" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "vagaNumber" TEXT NOT NULL,
    "admId" TEXT NOT NULL,

    CONSTRAINT "Temporario_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Temporario" ADD CONSTRAINT "Temporario_vagaNumber_fkey" FOREIGN KEY ("vagaNumber") REFERENCES "Vagancie"("number") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Temporario" ADD CONSTRAINT "Temporario_admId_fkey" FOREIGN KEY ("admId") REFERENCES "ADM"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
