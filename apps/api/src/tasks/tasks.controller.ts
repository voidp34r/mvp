import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseInterceptors,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { SessionToken } from '../auth/decorators';
import { AuditInterceptor } from '../auth/interceptors/audit.interceptor';

@Controller('tasks')
@UseInterceptors(AuditInterceptor)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@SessionToken() sessionToken: string, @Body() dto: CreateTaskDto) {
    return this.tasksService.create(sessionToken, dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(@SessionToken() sessionToken: string, @Query() query: QueryTasksDto) {
    return this.tasksService.findAll(sessionToken, query);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@SessionToken() sessionToken: string, @Param('id') id: string) {
    return this.tasksService.findOne(sessionToken, id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @SessionToken() sessionToken: string,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto
  ) {
    return this.tasksService.update(sessionToken, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@SessionToken() sessionToken: string, @Param('id') id: string) {
    return this.tasksService.remove(sessionToken, id);
  }

  @Post('projects')
  @HttpCode(HttpStatus.CREATED)
  async createProject(@SessionToken() sessionToken: string, @Body() dto: any) {
    return this.tasksService.createProject(sessionToken, dto);
  }

  @Get('projects')
  @HttpCode(HttpStatus.OK)
  async findProjects(@SessionToken() sessionToken: string) {
    return this.tasksService.findProjects(sessionToken);
  }
}
