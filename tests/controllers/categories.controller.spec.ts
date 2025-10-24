import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesController } from '../../src/categories/categories.controller';
import { CategoriesService } from '../../src/categories/categories.service';
import { PrismaService } from '../../src/services/prisma/prisma.service';
import { RedisService } from '../../src/services/redis/redis.service';
import { createMockPrismaService, createMockRedisService } from '../base';

describe('CategoriesController', () => {
  let controller: CategoriesController;
  let service: CategoriesService;
  let prismaService: ReturnType<typeof createMockPrismaService>;
  let redisService: ReturnType<typeof createMockRedisService>;

  const mockCategory = {
    id: 1,
    name: 'Electronics',
    description: 'Electronic products',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockCategories = [mockCategory];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [
        CategoriesService,
        {
          provide: PrismaService,
          useValue: createMockPrismaService(),
        },
        {
          provide: RedisService,
          useValue: createMockRedisService(),
        },
      ],
    }).compile();

    controller = module.get<CategoriesController>(CategoriesController);
    service = module.get<CategoriesService>(CategoriesService);
    prismaService = module.get(PrismaService);
    redisService = module.get(RedisService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of categories', async () => {
      prismaService.category.findMany.mockResolvedValue(mockCategories);
      redisService.get.mockResolvedValue(null);
      redisService.set.mockResolvedValue(undefined);

      const result = await controller.findAll();

      expect(result).toEqual(mockCategories);
      expect(prismaService.category.findMany).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single category', async () => {
      prismaService.category.findUnique.mockResolvedValue(mockCategory);
      redisService.get.mockResolvedValue(null);
      redisService.set.mockResolvedValue(undefined);

      const result = await controller.findOne('1');

      expect(result).toEqual(mockCategory);
      expect(prismaService.category.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });
  });

  describe('create', () => {
    const createCategoryDto = {
      name: 'Electronics',
      description: 'Electronic products',
    };

    it('should create a new category', async () => {
      prismaService.category.create.mockResolvedValue(mockCategory);
      redisService.del.mockResolvedValue(undefined);

      const result = await controller.create(createCategoryDto);

      expect(result).toEqual(mockCategory);
      expect(prismaService.category.create).toHaveBeenCalledWith({
        data: createCategoryDto,
      });
    });
  });

  describe('update', () => {
    const updateCategoryDto = {
      name: 'Updated Electronics',
      description: 'Updated electronic products',
    };

    it('should update a category', async () => {
      const updatedCategory = { ...mockCategory, ...updateCategoryDto };
      prismaService.category.update.mockResolvedValue(updatedCategory);
      redisService.del.mockResolvedValue(undefined);

      const result = await controller.update('1', updateCategoryDto);

      expect(result).toEqual(updatedCategory);
      expect(prismaService.category.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: updateCategoryDto,
      });
    });
  });

  describe('remove', () => {
    it('should delete a category', async () => {
      prismaService.category.delete.mockResolvedValue(mockCategory);
      redisService.del.mockResolvedValue(undefined);

      const result = await controller.remove('1');

      expect(result).toEqual(mockCategory);
      expect(prismaService.category.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });
  });
});