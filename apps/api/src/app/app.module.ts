import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { UploadModule } from '../upload/upload.module';
import { LabReportsModule } from '../lab-reports/lab-reports.module';
import { BiomarkersModule } from '../biomarkers/biomarkers.module';
import { ReadingsModule } from '../readings/readings.module';
import { DashboardModule } from '../dashboard/dashboard.module';
import { SuggestionsModule } from '../suggestions/suggestions.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UploadModule,
    LabReportsModule,
    BiomarkersModule,
    ReadingsModule,
    DashboardModule,
    SuggestionsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
