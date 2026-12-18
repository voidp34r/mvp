import { IsString, IsOptional, IsEnum, IsDateString, IsArray, IsUUID } from 'class-validator';
import { TaskStatus, TaskPriority } from '@prisma/client';

export class TaskResponseDto {
  @IsString()
  id!: string;

  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(TaskStatus)
  status!: TaskStatus;

  @IsEnum(TaskPriority)
  priority!: TaskPriority;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsString()
  userId!: string;

  @IsOptional()
  @IsUUID()
  projectId?: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsArray()
  @IsString({ each: true })
  tagIds!: string[];

  @IsDateString()
  createdAt!: string;

  @IsDateString()
  updatedAt!: string;
}
