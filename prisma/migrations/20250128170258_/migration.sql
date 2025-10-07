/*
  Warnings:

  - You are about to drop the column `zip` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "zip",
ADD COLUMN     "postalCode" TEXT NOT NULL DEFAULT '';
