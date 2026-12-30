import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  ACTIVITY_CATEGORIES,
  ACTIVITY_DEVICES,
  type ActivityCategory,
  type ActivityDevice,
} from '../activities.constants.js';

export class CreateManualActivityDto {
  @IsIn(ACTIVITY_CATEGORIES, { message: 'Kategori aktivitas tidak valid' })
  category: ActivityCategory;

  @IsIn(ACTIVITY_DEVICES, { message: 'Jenis perangkat tidak valid' })
  device: ActivityDevice;

  @IsOptional()
  @IsInt({ message: 'Durasi jam harus berupa bilangan bulat' })
  @Min(0, { message: 'Durasi jam tidak boleh negatif' })
  @Max(24, { message: 'Durasi jam maksimal 24 jam' })
  durationHours?: number;

  @IsOptional()
  @IsInt({ message: 'Durasi menit harus berupa bilangan bulat' })
  @Min(0, { message: 'Durasi menit tidak boleh negatif' })
  @Max(1440, { message: 'Durasi menit maksimal 1440 menit' })
  durationMinutes?: number;

  @IsString({ message: 'Tanggal aktivitas wajib diisi' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Format tanggal aktivitas harus YYYY-MM-DD',
  })
  activityDate: string;

  @IsOptional()
  @IsString({ message: 'Catatan harus berupa teks' })
  @MaxLength(1000, { message: 'Catatan maksimal 1000 karakter' })
  notes?: string;
}
