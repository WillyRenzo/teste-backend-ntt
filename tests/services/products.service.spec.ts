import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from '../../src/products/products.service';
import { PrismaService } from '../../src/services/prisma/prisma.service';
import { RedisService } from '../../src/services/redis/redis.service';

describe('ProductsService', () => {
  let service: ProductsService;
  let prismaService: any;
  let redisService: any;

  const mockProduct = {
    id: 1,
    name: 'iPhone 14',
    description: 'Latest iPhone model',
    price: 999.99,
    categoryId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    category: {
      id: 1,
      name: 'Electronics',
      description: 'Electronic products',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  };

  const mockProducts = [mockProduct];

  const mockPrismaService = {
    product: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const mockRedisService = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    ping: jest.fn(),
  };

  beforeEach(async () => {
    // Reset all mocks
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    prismaService = module.get<PrismaService>(PrismaService);
    redisService = module.get<RedisService>(RedisService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a product', async () => {
      const createDto = {
        name: 'iPhone 14',
        description: 'Latest iPhone model',
        price: 999.99,
        categoryId: 1,
      };
      prismaService.product.create.mockResolvedValue(mockProduct);

      const result = await service.create(createDto);

      expect(result).toEqual(mockProduct);
    });

    it('should handle creation errors', async () => {
      const createDto = {
        name: 'iPhone 14',
        description: 'Latest iPhone model',
        price: 999.99,
        categoryId: 999, // non-existent category
      };
      prismaService.product.create.mockRejectedValue(new Error('Foreign key constraint failed'));

      await expect(service.create(createDto)).rejects.toThrow('Foreign key constraint failed');
    });
  });

  describe('findAll', () => {
    it('should return all products without category filter', async () => {
      prismaService.product.findMany.mockResolvedValue(mockProducts);

      const result = await service.findAll();

      expect(result).toEqual(mockProducts);
    });

    it('should return products filtered by category', async () => {
      const filteredProducts = [mockProduct];
      prismaService.product.findMany.mockResolvedValue(filteredProducts);

      const result = await service.findAll(1);

      expect(result).toEqual(filteredProducts);
    });

    it('should return empty array when no products found', async () => {
      prismaService.product.findMany.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('should return a product by id', async () => {
      prismaService.product.findUnique.mockResolvedValue(mockProduct);

      const result = await service.findOne(1);

      expect(result).toEqual(mockProduct);
    });

    it('should return null when product not found', async () => {
      prismaService.product.findUnique.mockResolvedValue(null);

      const result = await service.findOne(999);

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update a product', async () => {
      const updateDto = { 
        name: 'iPhone 14 Pro',
        price: 1099.99 
      };
      const updatedProduct = { ...mockProduct, ...updateDto };
      prismaService.product.update.mockResolvedValue(updatedProduct);

      const result = await service.update(1, updateDto);

      expect(result).toEqual(updatedProduct);
    });

    it('should handle update errors for non-existent product', async () => {
      const updateDto = { name: 'Updated Product' };
      prismaService.product.update.mockRejectedValue(new Error('Record to update not found'));

      await expect(service.update(999, updateDto)).rejects.toThrow('Record to update not found');
    });

    it('should update only provided fields', async () => {
      const updateDto = { price: 799.99 };
      const updatedProduct = { ...mockProduct, price: 799.99 };
      prismaService.product.update.mockResolvedValue(updatedProduct);

      const result = await service.update(1, updateDto);

      expect(result).toEqual(updatedProduct);
    });
  });

  describe('remove', () => {
    it('should remove a product', async () => {
      prismaService.product.delete.mockResolvedValue(mockProduct);

      const result = await service.remove(1);

      expect(result).toEqual(true);
      expect(prismaService.product.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('should handle removal errors for non-existent product', async () => {
      prismaService.product.delete.mockRejectedValue(new Error('Record to delete does not exist'));

      await expect(service.remove(999)).rejects.toThrow('Record to delete does not exist');
    });
  });
});