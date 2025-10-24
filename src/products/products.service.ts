import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../services/prisma/prisma.service';
import { RedisService } from '../services/redis/redis.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService, private redis: RedisService) {}

  private readonly cacheKeyAll = 'products:all';

  async findAll(page = 1, limit = 10) {
    try {
      const cache = await this.redis.get(this.cacheKeyAll);
      if (cache) return cache;

      const skip = (page - 1) * limit;
      const products = await this.prisma.product.findMany({
        include: { category: true },
        skip,
        take: limit,
      });

      await this.redis.set(this.cacheKeyAll, products, 60);
      return products;
    } catch (error) {
      throw error;
    }
  }

  async findOne(id: number) {
    try {
      const cacheKey = `product:${id}`;
      const cache = await this.redis.get(cacheKey);
      if (cache) return cache;

      const product = await this.prisma.product.findUnique({
        where: { id },
        include: { category: true },
      });

      await this.redis.set(cacheKey, product, 60);
      return product;
    } catch (error) {
      throw error;
    }
  }

  async create(data: CreateProductDto) {
    try {
      const product = await this.prisma.product.create({ data });
      return product;
    } catch (error) {
      throw error;
    }
  }

  async update(id: number, data: UpdateProductDto) {
    try {
      const product = await this.prisma.product.update({ where: { id }, data });
      await this.redis.del(`product:${id}`);
      return product;
    } catch (error) {
      throw error;
    }
  }

  async remove(id: number) {
    try {
      await this.prisma.product.delete({ where: { id } });
      await this.redis.del(`product:${id}`);
      return true;
    } catch (error) {
      throw error;
    }
  }
}
