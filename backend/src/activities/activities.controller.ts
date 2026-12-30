import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ActivitiesService } from './activities.service.js';
import { CreateManualActivityDto } from './dto/create-manual-activity.dto.js';
import { ListActivitiesQueryDto } from './dto/list-activities-query.dto.js';

@Controller('activities')
@UseGuards(JwtAuthGuard)
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Post('manual')
  @HttpCode(HttpStatus.CREATED)
  async createManual(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateManualActivityDto,
  ) {
    const activity = await this.activitiesService.createManual(user.id, dto);
    return {
      message: 'Aktivitas manual berhasil disimpan.',
      activity,
    };
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async listActivities(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListActivitiesQueryDto,
  ) {
    return this.activitiesService.listActivities(user.id, query);
  }
}
