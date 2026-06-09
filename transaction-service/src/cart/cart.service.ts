import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddCartDto } from '../dto/add-cart.dto';
import { UpdateCartDto } from '../dto/update-cart.dto';
import axios from 'axios';

@Injectable()
export class CartService {
  private productServiceUrl =
    process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';

  constructor(private prisma: PrismaService) {}

  private async getProductFromService(productId: number) {
    try {
      const res = await axios.get(
        `${this.productServiceUrl}/products/${productId}`,
      );
      return res.data;
    } catch (e) {
      throw new NotFoundException('Product not found');
    }
  }

  private async getUserCart(userId: number) {
    return this.prisma.carts.findFirst({
      where: { user_id: userId },
      include: { cart_items: true },
    });
  }

  async getCart(userId: number) {
    const cart = await this.getUserCart(userId);

    if (!cart || cart.cart_items.length === 0) {
      return { cart_items: [] };
    }

    const items = await Promise.all(
      cart.cart_items.map(async (item) => {
        const product = await this.getProductFromService(item.product_id);
        return {
          cart_item_id: item.id,
          product_id: item.product_id,
          name: product.name,
          price: product.price,
          quantity: item.quantity,
        };
      }),
    );

    return { cart_id: cart.id, cart_items: items };
  }

  async addToCart(userId: number, dto: AddCartDto) {
    const product = await this.getProductFromService(dto.product_id);

    if (dto.quantity > product.stock) {
      throw new BadRequestException(
        'Quantity exceeds available stock',
      );
    }

    let cart = await this.getUserCart(userId);

    if (!cart) {
      cart = await this.prisma.carts.create({
        data: { user_id: userId },
        include: { cart_items: true },
      });
    }

    const existingItem = cart.cart_items.find(
      (i) => i.product_id === dto.product_id,
    );

    if (existingItem) {
      throw new BadRequestException('Product already exists in cart');
    }

    await this.prisma.cart_items.create({
      data: {
        cart_id: cart.id,
        product_id: dto.product_id,
        quantity: dto.quantity,
      },
    });

    return { message: 'Item added to cart successfully' };
  }

  async updateCartItem(userId: number, productId: number, dto: UpdateCartDto) {
    const product = await this.getProductFromService(productId);

    if (dto.quantity > product.stock) {
      throw new BadRequestException('Quantity exceeds available stock');
    }

    const cart = await this.getUserCart(userId);

    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    const item = cart.cart_items.find((i) => i.product_id === productId);

    if (!item) {
      throw new NotFoundException('Product not found in cart');
    }

    await this.prisma.cart_items.update({
      where: { id: item.id },
      data: { quantity: dto.quantity },
    });

    return { message: 'Cart item updated successfully' };
  }

  async deleteCartItem(userId: number, productId: number) {
    const cart = await this.getUserCart(userId);

    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    const item = cart.cart_items.find((i) => i.product_id === productId);

    if (!item) {
      throw new NotFoundException('Product not found in cart');
    }

    await this.prisma.cart_items.delete({ where: { id: item.id } });

    return { message: 'Item removed from cart successfully' };
  }

  async clearCart(userId: number) {
    const cart = await this.getUserCart(userId);

    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    await this.prisma.cart_items.deleteMany({ where: { cart_id: cart.id } });

    return { message: 'Cart cleared successfully' };
  }
}
