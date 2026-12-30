import { IsIn, IsOptional, Matches } from 'class-validator';

export const DASHBOARD_PERIODS = ['daily', 'weekly', 'monthly'] as const;
export type DashboardPeriod = (typeof DASHBOARD_PERIODS)[number];

export class DashboardSummaryQueryDto {
  @IsOptional()
  @IsIn(DASHBOARD_PERIODS, {
    message: 'Periode harus daily, weekly, atau monthly',
  })
  period?: DashboardPeriod;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Format date harus YYYY-MM-DD',
  })
  date?: string;
}
