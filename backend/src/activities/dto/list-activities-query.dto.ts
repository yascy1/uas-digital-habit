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

export const ALLOWED_SORT_BY = [
  'activity_date',
  'duration_seconds',
  'created_at',
  'category',
] as const;

export type ActivitySortBy = (typeof ALLOWED_SORT_BY)[number];

export class ListActivitiesQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  search?: string;

  @IsOptional()
  @IsIn(ACTIVITY_CATEGORIES, { message: 'Filter kategori tidak valid' })
  category?: ActivityCategory;

  @IsOptional()
  @IsIn(ACTIVITY_DEVICES, { message: 'Filter perangkat tidak valid' })
  device?: ActivityDevice;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Format startDate harus YYYY-MM-DD',
  })
  startDate?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Format endDate harus YYYY-MM-DD',
  })
  endDate?: string;

  @IsOptional()
  @IsIn(ALLOWED_SORT_BY, { message: 'Kolom pengurutan tidak valid' })
  sortBy?: ActivitySortBy;

  @IsOptional()
  @IsIn(['asc', 'desc'], { message: 'Urutan harus asc atau desc' })
  sortOrder?: 'asc' | 'desc';

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(500)
  limit?: number;
}
