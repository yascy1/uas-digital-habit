import { Transform } from 'class-transformer';
import { IsIn, IsOptional, Matches } from 'class-validator';

export const DASHBOARD_PERIODS = ['daily', 'weekly', 'monthly'] as const;
export type DashboardPeriod = (typeof DASHBOARD_PERIODS)[number];

const emptyToUndefined = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

export class DashboardSummaryQueryDto {
  @Transform(emptyToUndefined)
  @IsOptional()
  @IsIn(DASHBOARD_PERIODS, {
    message: 'Periode harus daily, weekly, atau monthly',
  })
  period?: DashboardPeriod;

  @Transform(emptyToUndefined)
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Format date harus YYYY-MM-DD',
  })
  date?: string;
}
