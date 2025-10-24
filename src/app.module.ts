import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';
import { RedisModule } from './services/redis/redis.module';
import { PrismaService } from './services/prisma/prisma.service';
import { PrismaModule } from './services/prisma/prisma.module';
import { CacheModule } from '@nestjs/cache-manager';
import { RedisOptions } from './configs/redis.constants';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ProductsModule,
    CategoriesModule,
    RedisModule,
    PrismaModule,
    CacheModule.registerAsync(RedisOptions),
  ],
  providers: [PrismaService],
})
export class AppModule {}
