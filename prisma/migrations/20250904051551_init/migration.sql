-- CreateEnum
CREATE TYPE "public"."DataSource" AS ENUM ('DOCUMENT', 'LINK');

-- CreateEnum
CREATE TYPE "public"."UploadStatus" AS ENUM ('SUCCESS', 'FAILED', 'PENDING');

-- CreateEnum
CREATE TYPE "public"."dataProcessingStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED');

-- CreateTable
CREATE TABLE "public"."UploadedData" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "dataSource" "public"."DataSource" NOT NULL,
    "uploadStatus" "public"."UploadStatus" NOT NULL DEFAULT 'PENDING',
    "errorMessage" TEXT,
    "dataProcessingStatus" "public"."dataProcessingStatus" NOT NULL DEFAULT 'PENDING',
    "mimeType" TEXT,

    CONSTRAINT "UploadedData_pkey" PRIMARY KEY ("id")
);
