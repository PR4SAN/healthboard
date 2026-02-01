-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255),
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lab_reports" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "report_date" DATE NOT NULL,
    "lab_name" VARCHAR(255),
    "file_path" VARCHAR(500) NOT NULL,
    "original_filename" VARCHAR(255) NOT NULL,
    "processing_status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "processing_error" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lab_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "biomarkers" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "display_name" VARCHAR(255) NOT NULL,
    "original_names" JSONB NOT NULL DEFAULT '[]',
    "category" VARCHAR(100),
    "unit" VARCHAR(50),
    "description" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "biomarkers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "biomarker_readings" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "biomarker_id" INTEGER NOT NULL,
    "lab_report_id" INTEGER,
    "value" DECIMAL(10,4) NOT NULL,
    "unit" VARCHAR(50),
    "reference_min" DECIMAL(10,4),
    "reference_max" DECIMAL(10,4),
    "reading_date" DATE NOT NULL,
    "source_name" VARCHAR(255),
    "notes" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "biomarker_readings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "duplicate_suggestions" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "biomarker_id_1" INTEGER NOT NULL,
    "biomarker_id_2" INTEGER NOT NULL,
    "similarity_score" DECIMAL(5,4),
    "status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolved_at" TIMESTAMPTZ,

    CONSTRAINT "duplicate_suggestions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "lab_reports_user_id_idx" ON "lab_reports"("user_id");

-- CreateIndex
CREATE INDEX "lab_reports_report_date_idx" ON "lab_reports"("report_date");

-- CreateIndex
CREATE INDEX "biomarkers_user_id_idx" ON "biomarkers"("user_id");

-- CreateIndex
CREATE INDEX "biomarkers_category_idx" ON "biomarkers"("category");

-- CreateIndex
CREATE UNIQUE INDEX "biomarkers_user_id_display_name_key" ON "biomarkers"("user_id", "display_name");

-- CreateIndex
CREATE INDEX "biomarker_readings_user_id_idx" ON "biomarker_readings"("user_id");

-- CreateIndex
CREATE INDEX "biomarker_readings_biomarker_id_idx" ON "biomarker_readings"("biomarker_id");

-- CreateIndex
CREATE INDEX "biomarker_readings_reading_date_idx" ON "biomarker_readings"("reading_date");

-- CreateIndex
CREATE INDEX "duplicate_suggestions_user_id_status_idx" ON "duplicate_suggestions"("user_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "duplicate_suggestions_user_id_biomarker_id_1_biomarker_id_2_key" ON "duplicate_suggestions"("user_id", "biomarker_id_1", "biomarker_id_2");

-- AddForeignKey
ALTER TABLE "lab_reports" ADD CONSTRAINT "lab_reports_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "biomarkers" ADD CONSTRAINT "biomarkers_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "biomarker_readings" ADD CONSTRAINT "biomarker_readings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "biomarker_readings" ADD CONSTRAINT "biomarker_readings_biomarker_id_fkey" FOREIGN KEY ("biomarker_id") REFERENCES "biomarkers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "biomarker_readings" ADD CONSTRAINT "biomarker_readings_lab_report_id_fkey" FOREIGN KEY ("lab_report_id") REFERENCES "lab_reports"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "duplicate_suggestions" ADD CONSTRAINT "duplicate_suggestions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "duplicate_suggestions" ADD CONSTRAINT "duplicate_suggestions_biomarker_id_1_fkey" FOREIGN KEY ("biomarker_id_1") REFERENCES "biomarkers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "duplicate_suggestions" ADD CONSTRAINT "duplicate_suggestions_biomarker_id_2_fkey" FOREIGN KEY ("biomarker_id_2") REFERENCES "biomarkers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
