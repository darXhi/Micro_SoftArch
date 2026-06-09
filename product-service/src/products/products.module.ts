import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { CategoriesController } from '../categories/categories.controller';
import { CategoriesService } from '../categories/categories.service';
import { PrismaModule } from '../prisma/prisma.module';
import { JwtStrategy } from '../strategies/jwt.strategy';

@Module({
  imports: [
    PrismaModule,
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'jomoro_koffee_secret_key',
    }),
  ],
  controllers: [ProductsController, CategoriesController],
  providers: [ProductsService, CategoriesService, JwtStrategy],
})
export class ProductsModule {}
