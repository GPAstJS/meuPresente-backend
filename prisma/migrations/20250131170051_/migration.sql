/*
  Warnings:

  - You are about to drop the column `asaasId` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "asaasId" TEXT;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "asaasId";
