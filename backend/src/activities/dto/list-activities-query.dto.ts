import { Transform, Type } from 'class-transformer';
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

const emptyToUndefined = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

export class ListActivitiesQueryDto {
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsString()
  @MaxLength(150)
  search?: string;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsIn(ACTIVITY_CATEGORIES, { message: 'Filter kategori tidak valid' })
  category?: ActivityCategory;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsIn(ACTIVITY_DEVICES, { message: 'Filter perangkat tidak valid' })
  device?: ActivityDevice;

  @Transform(emptyToUndefined)
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Format startDate harus YYYY-MM-DD',
  })
  startDate?: string;

  @Transform(emptyToUndefined)
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Format endDate harus YYYY-MM-DD',
  })
  endDate?: string;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsIn(ALLOWED_SORT_BY, { message: 'Kolom pengurutan tidak valid' })
  sortBy?: ActivitySortBy;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsIn(['asc', 'desc'], { message: 'Urutan harus asc atau desc' })
  sortOrder?: 'asc' | 'desc';

  @Transform(emptyToUndefined)
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @Transform(emptyToUndefined)
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  limit?: number;
}
