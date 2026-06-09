import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';

@Injectable()
export class OrdersService {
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
      throw new NotFoundException(`Product with id ${productId} not found`);
    }
  }

  private async reduceProductStock(
    productId: number,
    quantity: number,
    token: string,
  ) {
    await axios.post(
      `${this.productServiceUrl}/admin/products/${productId}/reduce`,
      { quantity },
      { headers: { Authorization: token } },
    );
  }

  async getOrders(userId: number) {
    return this.prisma.orders.findMany({
      where: { user_id: userId },
      include: { order_details: true },
      orderBy: { created_at: 'desc' },
    });
  }

  async getOrderDetail(userId: number, orderId: number) {
    const order = await this.prisma.orders.findFirst({
      where: { id: orderId, user_id: userId },
      include: { order_details: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const details = await Promise.all(
      order.order_details.map(async (detail) => {
        const product = await this.getProductFromService(detail.product_id);
        return {
          order_detail_id: detail.id,
          product_id: detail.product_id,
          name: product.name,
          quantity: detail.quantity,
          price: detail.price,
        };
      }),
    );

    return {
      order_id: order.id,
      created_at: order.created_at,
      order_details: details,
    };
  }

  async checkout(userId: number, authToken: string) {
    const cart = await this.prisma.carts.findFirst({
      where: { user_id: userId },
      include: { cart_items: true },
    });

    if (!cart || cart.cart_items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    const order = await this.prisma.orders.create({
      data: { user_id: userId },
    });

    for (const item of cart.cart_items) {
      const product = await this.getProductFromService(item.product_id);

      await this.prisma.order_details.create({
        data: {
          order_id: order.id,
          product_id: item.product_id,
          price: product.price,
          quantity: item.quantity,
        },
      });

      await this.reduceProductStock(item.product_id, item.quantity, authToken);
    }

    await this.prisma.cart_items.deleteMany({ where: { cart_id: cart.id } });

    return { message: 'Checkout successful' };
  }
}
