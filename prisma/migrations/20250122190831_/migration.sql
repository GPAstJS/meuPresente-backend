/*
  Warnings:

  - You are about to drop the column `authorId` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Event" ALTER COLUMN "authorId" DROP DEFAULT,
ADD CONSTRAINT "Event_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "Event_authorId_seq";

-- DropIndex
DROP INDEX "Event_id_key";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "authorId";
