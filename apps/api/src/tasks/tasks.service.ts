import { Injectable, Logger, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { TaskStatus, TaskPriority } from '@prisma/client';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getUserIdFromSession(sessionToken: string): Promise<string | null> {
    const session = await this.prisma.session.findUnique({
      where: { sessionToken },
    });
    if (!session || session.expires < new Date()) {
      return null;
    }
    return session.userId;
  }

  async create(sessionToken: string, dto: CreateTaskDto) {
    const userId = await this.getUserIdFromSession(sessionToken);
    if (!userId) {
      throw new ForbiddenException('Sessao invalida ou expirada');
    }

    if (dto.projectId) {
      const project = await this.prisma.project.findUnique({
        where: { id: dto.projectId },
      });
      if (!project || project.userId !== userId) {
        throw new ForbiddenException('Projeto nao encontrado ou nao pertence ao usuario');
      }
    }

    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: dto.categoryId },
      });
      if (!category || category.userId !== userId) {
        throw new ForbiddenException('Categoria nao encontrada ou nao pertence ao usuario');
      }
    }

    const task = await this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description ?? null,
        status: dto.status ?? TaskStatus.TODO,
        priority: dto.priority ?? TaskPriority.MEDIUM,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        userId,
        projectId: dto.projectId ?? null,
        categoryId: dto.categoryId ?? null,
        tags:
          dto.tagIds && dto.tagIds.length > 0
            ? {
                connect: dto.tagIds.map((tagId) => ({ id: tagId })),
              }
            : undefined,
        subtasks:
          dto.subtaskTitles && dto.subtaskTitles.length > 0
            ? {
                create: dto.subtaskTitles.map((title) => ({ title })),
              }
            : undefined,
      },
      include: {
        tags: true,
        subtasks: true,
        project: true,
        category: true,
      },
    });

    await this.prisma.taskHistory.create({
      data: {
        taskId: task.id,
        userId,
        field: 'create',
        newValue: task.title,
      },
    });

    this.logger.log(`Tarefa criada: ${task.id} por ${userId}`);
    return task;
  }

  async findAll(sessionToken: string, query: QueryTasksDto) {
    const userId = await this.getUserIdFromSession(sessionToken);
    if (!userId) {
      throw new ForbiddenException('Sessao invalida ou expirada');
    }

    const { status, priority, projectId, categoryId, search, take = 20, skip = 0 } = query;

    const where: any = { userId };
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (projectId) where.projectId = projectId;
    if (categoryId) where.categoryId = categoryId;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [tasks, total] = await this.prisma.$transaction([
      this.prisma.task.findMany({
        where,
        take,
        skip,
        orderBy: { updatedAt: 'desc' },
        include: {
          tags: true,
          subtasks: true,
          project: true,
          category: true,
        },
      }),
      this.prisma.task.count({ where }),
    ]);

    return { tasks, total, skip, take };
  }

  async findOne(sessionToken: string, id: string) {
    const userId = await this.getUserIdFromSession(sessionToken);
    if (!userId) {
      throw new ForbiddenException('Sessao invalida ou expirada');
    }

    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        tags: true,
        subtasks: true,
        project: true,
        category: true,
        taskHistory: { orderBy: { createdAt: 'desc' }, take: 10 },
      },
    });

    if (!task) {
      throw new NotFoundException('Tarefa nao encontrada');
    }
    if (task.userId !== userId) {
      throw new ForbiddenException('Acesso negado a esta tarefa');
    }

    return task;
  }

  async update(sessionToken: string, id: string, dto: UpdateTaskDto) {
    const userId = await this.getUserIdFromSession(sessionToken);
    if (!userId) {
      throw new ForbiddenException('Sessao invalida ou expirada');
    }

    const existing = await this.prisma.task.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Tarefa nao encontrada');
    }
    if (existing.userId !== userId) {
      throw new ForbiddenException('Acesso negado a esta tarefa');
    }

    const updates: any = {};
    const historyEntries: any[] = [];

    if (dto.title !== undefined && dto.title !== existing.title) {
      updates.title = dto.title;
      historyEntries.push({ field: 'title', oldValue: existing.title, newValue: dto.title });
    }
    if (dto.description !== undefined && dto.description !== existing.description) {
      updates.description = dto.description;
      historyEntries.push({
        field: 'description',
        oldValue: existing.description,
        newValue: dto.description,
      });
    }
    if (dto.status !== undefined) {
      updates.status = dto.status;
      historyEntries.push({ field: 'status', oldValue: existing.status, newValue: dto.status });
    }
    if (dto.priority !== undefined) {
      updates.priority = dto.priority;
      historyEntries.push({
        field: 'priority',
        oldValue: existing.priority,
        newValue: dto.priority,
      });
    }
    if (dto.dueDate !== undefined) {
      updates.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
      historyEntries.push({
        field: 'dueDate',
        oldValue: existing.dueDate?.toISOString(),
        newValue: dto.dueDate,
      });
    }
    if (dto.projectId !== undefined) {
      updates.projectId = dto.projectId;
      historyEntries.push({
        field: 'projectId',
        oldValue: existing.projectId,
        newValue: dto.projectId,
      });
    }
    if (dto.categoryId !== undefined) {
      updates.categoryId = dto.categoryId;
      historyEntries.push({
        field: 'categoryId',
        oldValue: existing.categoryId,
        newValue: dto.categoryId,
      });
    }

    const task = await this.prisma.task.update({
      where: { id },
      data: updates,
      include: { tags: true, subtasks: true, project: true, category: true },
    });

    if (historyEntries.length > 0) {
      await this.prisma.taskHistory.createMany({
        data: historyEntries.map((e) => ({
          taskId: id,
          userId,
          field: e.field,
          oldValue: e.oldValue ?? null,
          newValue: e.newValue ?? null,
        })),
      });
    }

    this.logger.log(`Tarefa atualizada: ${id} por ${userId}`);
    return task;
  }

  async remove(sessionToken: string, id: string) {
    const userId = await this.getUserIdFromSession(sessionToken);
    if (!userId) {
      throw new ForbiddenException('Sessao invalida ou expirada');
    }

    const existing = await this.prisma.task.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Tarefa nao encontrada');
    }
    if (existing.userId !== userId) {
      throw new ForbiddenException('Acesso negado a esta tarefa');
    }

    await this.prisma.task.delete({ where: { id } });
    this.logger.log(`Tarefa excluida: ${id} por ${userId}`);
    return { success: true };
  }

  async createProject(sessionToken: string, dto: any) {
    const userId = await this.getUserIdFromSession(sessionToken);
    if (!userId) {
      throw new ForbiddenException('Sessao invalida ou expirada');
    }

    const project = await this.prisma.project.create({
      data: {
        name: dto.name,
        description: dto.description ?? null,
        status: dto.status ?? 'active',
        priority: dto.priority ?? TaskPriority.MEDIUM,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        userId,
      },
    });
    this.logger.log(`Projeto criado: ${project.id} por ${userId}`);
    return project;
  }

  async findProjects(sessionToken: string) {
    const userId = await this.getUserIdFromSession(sessionToken);
    if (!userId) {
      throw new ForbiddenException('Sessao invalida ou expirada');
    }

    return this.prisma.project.findMany({
      where: { userId },
      include: { _count: { select: { tasks: true } } },
      orderBy: { updatedAt: 'desc' },
    });
  }
}
