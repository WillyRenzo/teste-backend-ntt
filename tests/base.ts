import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../src/services/prisma/prisma.service';
import { RedisService } from '../src/services/redis/redis.service';

export const createMockPrismaService = () => ({
  category: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  product: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
});

export const createMockRedisService = () => ({
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  ping: jest.fn(),
});

export const createMockConfigService = () => ({
  get: jest.fn().mockImplementation((key: string) => {
    const config: Record<string, string> = {
      REDIS_URL: 'redis://localhost:6379',
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/mini_loja?schema=public',
    };
    return config[key];
  }),
});

export const createTestingModule = async (providers: any[] = []) => {
  const module: TestingModule = await Test.createTestingModule({
    providers: [
      {
        provide: PrismaService,
        useValue: createMockPrismaService(),
      },
      {
        provide: RedisService,
        useValue: createMockRedisService(),
      },
      {
        provide: ConfigService,
        useValue: createMockConfigService(),
      },
      ...providers,
    ],
  }).compile();

  return module;
};