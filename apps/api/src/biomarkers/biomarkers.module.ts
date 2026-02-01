import { Module } from '@nestjs/common';
import { BiomarkersController } from './biomarkers.controller';
import { BiomarkersService } from './biomarkers.service';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [UploadModule],
  controllers: [BiomarkersController],
  providers: [BiomarkersService],
})
export class BiomarkersModule {}
