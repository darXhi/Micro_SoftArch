import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from '../dto/create-product.dto';
import { ReduceStockDto } from '../dto/reduce-stock.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.products.findMany({
      include: { category: true },
    });
  }

  async findOne(id: number) {
    const product = await this.prisma.products.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async create(dto: CreateProductDto) {
    const category = await this.prisma.categories.findUnique({
      where: { id: dto.category_id },
    });

    if (!category) {
      throw new BadRequestException('Category not found');
    }

    await this.prisma.products.create({
      data: {
        name: dto.name,
        description: dto.description,
        price: dto.price,
        stock: dto.stock,
        image_url: dto.image_url || null,
        category_id: dto.category_id,
      },
    });

    return { message: 'Product created successfully' };
  }

  async update(id: number, dto: CreateProductDto) {
    const product = await this.prisma.products.findUnique({ where: { id } });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const category = await this.prisma.categories.findUnique({
      where: { id: dto.category_id },
    });

    if (!category) {
      throw new BadRequestException('Category not found');
    }

    await this.prisma.products.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        price: dto.price,
        stock: dto.stock,
        image_url: dto.image_url || null,
        category_id: dto.category_id,
      },
    });

    return { message: 'Product updated successfully' };
  }

  async reduce(id: number, dto: ReduceStockDto) {
    const product = await this.prisma.products.findUnique({ where: { id } });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (dto.quantity > product.stock) {
      throw new BadRequestException('Quantity exceeds available stock');
    }

    await this.prisma.products.update({
      where: { id },
      data: { stock: product.stock - dto.quantity },
    });

    return { message: 'Stock reduced successfully' };
  }

  async delete(id: number) {
    const product = await this.prisma.products.findUnique({ where: { id } });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.prisma.products.delete({ where: { id } });

    return { message: 'Product deleted successfully' };
  }
}
