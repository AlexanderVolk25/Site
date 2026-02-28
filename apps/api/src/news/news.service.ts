import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';

@Injectable()
export class NewsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query?: { category?: string; search?: string; page?: number; limit?: number }) {
    const page = query?.page || 1;
    const limit = query?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = { published: true };
    if (query?.category) where.category = { slug: query.category };
    if (query?.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { excerpt: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.news.findMany({
        where,
        include: { category: true },
        orderBy: { publishedAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.news.count({ where }),
    ]);

    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async findBySlug(slug: string) {
    const news = await this.prisma.news.findUnique({
      where: { slug },
      include: { category: true },
    });
    if (!news || !news.published) throw new NotFoundException('News not found');
    return news;
  }

  async getCategories() {
    return this.prisma.newsCategory.findMany();
  }

  async create(dto: CreateNewsDto) {
    return this.prisma.news.create({
      data: { ...dto, publishedAt: dto.published ? new Date() : null },
    });
  }

  async update(id: string, dto: UpdateNewsDto) {
    return this.prisma.news.update({ where: { id }, data: dto });
  }

  async delete(id: string) {
    return this.prisma.news.delete({ where: { id } });
  }

  async findAllAdmin() {
    return this.prisma.news.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
