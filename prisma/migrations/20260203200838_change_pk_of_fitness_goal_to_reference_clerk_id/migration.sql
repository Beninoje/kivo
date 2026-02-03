-- DropForeignKey
ALTER TABLE "FitnessProfile" DROP CONSTRAINT "FitnessProfile_userId_fkey";

-- AlterTable
ALTER TABLE "FitnessProfile" ALTER COLUMN "userId" SET DATA TYPE TEXT;

-- AddForeignKey
ALTER TABLE "FitnessProfile" ADD CONSTRAINT "FitnessProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("clerkId") ON DELETE RESTRICT ON UPDATE CASCADE;
