import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CartService } from './cart.service';
import { AddCartDto } from '../dto/add-cart.dto';
import { UpdateCartDto } from '../dto/update-cart.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@ApiTags('Cart')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('cart')
export class CartController {
  constructor(private cartService: CartService) {}

  @Get()
  @ApiOperation({ summary: 'Get user cart' })
  getCart(@Request() req) {
    return this.cartService.getCart(req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Add item to cart' })
  addToCart(@Request() req, @Body() dto: AddCartDto) {
    return this.cartService.addToCart(req.user.id, dto);
  }

  @Post(':product_id/update')
  @ApiOperation({ summary: 'Update cart item quantity' })
  updateCartItem(
    @Request() req,
    @Param('product_id', ParseIntPipe) productId: number,
    @Body() dto: UpdateCartDto,
  ) {
    return this.cartService.updateCartItem(req.user.id, productId, dto);
  }

  @Post(':product_id/delete')
  @ApiOperation({ summary: 'Remove item from cart' })
  deleteCartItem(
    @Request() req,
    @Param('product_id', ParseIntPipe) productId: number,
  ) {
    return this.cartService.deleteCartItem(req.user.id, productId);
  }

  @Post('clear')
  @ApiOperation({ summary: 'Clear all items from cart' })
  clearCart(@Request() req) {
    return this.cartService.clearCart(req.user.id);
  }
}
