/*
  Warnings:

  - Added the required column `background` to the `Event` table without a default value. This is not possible if the table is not empty.
  - Added the required column `color` to the `Event` table without a default value. This is not possible if the table is not empty.
  - Added the required column `design` to the `Event` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "background" TEXT NOT NULL,
ADD COLUMN     "color" TEXT NOT NULL,
ADD COLUMN     "design" TEXT NOT NULL;
