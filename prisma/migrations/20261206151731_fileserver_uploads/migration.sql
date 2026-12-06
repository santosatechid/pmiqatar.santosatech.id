-- AlterTable
ALTER TABLE "uploads" ADD COLUMN     "remoteUrl" TEXT,
ALTER COLUMN "storedName" DROP NOT NULL;
