/*
  Warnings:

  - You are about to drop the column `scheduledDate` on the `WorkoutSession` table. All the data in the column will be lost.
  - The `perceivedEffort` column on the `WorkoutSession` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "EffortLevel" AS ENUM ('EASY', 'MODERATE', 'HARD', 'MAX');

-- AlterTable
ALTER TABLE "WorkoutSession" DROP COLUMN "scheduledDate",
DROP COLUMN "perceivedEffort",
ADD COLUMN     "perceivedEffort" "EffortLevel";
