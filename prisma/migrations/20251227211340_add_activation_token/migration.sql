/*
  Warnings:

  - A unique constraint covering the columns `[token]` on the table `ActivationCode` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "ActivationCode" ADD COLUMN     "token" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "ActivationCode_token_key" ON "ActivationCode"("token");
