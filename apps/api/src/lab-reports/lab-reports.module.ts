import { Module } from '@nestjs/common';
import { LabReportsController } from './lab-reports.controller';
import { LabReportsService } from './lab-reports.service';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [StorageModule],
  controllers: [LabReportsController],
  providers: [LabReportsService],
})
export class LabReportsModule {}
