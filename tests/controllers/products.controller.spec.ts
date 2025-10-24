import { Test, TestingModule } from '@nestjs/testing';
import { ProductsController } from '../../src/products/products.controller';
import { ProductsService } from '../../src/products/products.service';
import { PrismaService } from '../../src/services/prisma/prisma.service';
import { RedisService } from '../../src/services/redis/redis.service';
import { createMockPrismaService, createMockRedisService } from '../base';

describe('ProductsController', () => {
  let controller: ProductsController;
  let service: ProductsService;
  let prismaService: ReturnType<typeof createMockPrismaService>;
  let redisService: ReturnType<typeof createMockRedisService>;

  const mockProduct = {
    id: 1,
    name: 'iPhone 14',
    description: 'Latest iPhone model',
    price: 999.99,
    categoryId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockProducts = [mockProduct];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        ProductsService,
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

    controller = module.get<ProductsController>(ProductsController);
    service = module.get<ProductsService>(ProductsService);
    prismaService = module.get(PrismaService);
    redisService = module.get(RedisService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of products', async () => {
      prismaService.product.findMany.mockResolvedValue(mockProducts);
      redisService.get.mockResolvedValue(null);
      redisService.set.mockResolvedValue(undefined);

      const result = await controller.findAll();

      expect(result).toEqual(mockProducts);
    });

    it('should return cached products from Redis', async () => {
      redisService.get.mockResolvedValue(mockProducts);

      const result = await controller.findAll();

      expect(result).toEqual(mockProducts);
    });

    it('should filter products by category', async () => {
      const filteredProducts = [mockProduct];
      prismaService.product.findMany.mockResolvedValue(filteredProducts);
      redisService.get.mockResolvedValue(null);

      const result = await controller.findAll(1);

      expect(result).toEqual(filteredProducts);
    });
  });

  describe('findOne', () => {
    it('should return a single product', async () => {
      prismaService.product.findUnique.mockResolvedValue(mockProduct);
      redisService.get.mockResolvedValue(null);
      redisService.set.mockResolvedValue(undefined);

      const result = await controller.findOne('1');

      expect(result).toEqual(mockProduct);
    });

    it('should return cached product from Redis', async () => {
      redisService.get.mockResolvedValue(mockProduct);

      const result = await controller.findOne('1');

      expect(result).toEqual(mockProduct);
      expect(redisService.get).toHaveBeenCalledWith('product:1');
    });
  });

  describe('create', () => {
    const createProductDto = {
      name: 'iPhone 14',
      description: 'Latest iPhone model',
      price: 999.99,
      categoryId: 1,
    };

    it('should create a new product', async () => {
      prismaService.product.create.mockResolvedValue(mockProduct);
      redisService.del.mockResolvedValue(undefined);

      const result = await controller.create(createProductDto);

      expect(result).toEqual(mockProduct);
    });
  });

  describe('update', () => {
    const updateProductDto = {
      name: 'iPhone 14 Pro',
      price: 1099.99,
    };

    it('should update a product', async () => {
      const updatedProduct = { ...mockProduct, ...updateProductDto };
      prismaService.product.update.mockResolvedValue(updatedProduct);
      redisService.del.mockResolvedValue(undefined);

      const result = await controller.update('1', updateProductDto);

      expect(result).toEqual(updatedProduct);
      expect(redisService.del).toHaveBeenCalledWith('product:1');
    });
  });

  describe('remove', () => {
    it('should delete a product', async () => {
      prismaService.product.delete.mockResolvedValue(mockProduct);
      redisService.del.mockResolvedValue(undefined);

      const result = await controller.remove('1');

      expect(result).toEqual(true);
      expect(prismaService.product.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(redisService.del).toHaveBeenCalledWith('product:1');
    });
  });
});