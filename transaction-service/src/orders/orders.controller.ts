import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
  Headers,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all orders for logged in user' })
  getOrders(@Request() req) {
    return this.ordersService.getOrders(req.user.id);
  }

  @Post(':id')
  @ApiOperation({ summary: 'Get order detail by id' })
  getOrderDetail(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.ordersService.getOrderDetail(req.user.id, id);
  }

  @Post()
  @ApiOperation({ summary: 'Checkout - create order from cart' })
  checkout(@Request() req, @Headers('authorization') authorization: string) {
    return this.ordersService.checkout(req.user.id, authorization);
  }
}
