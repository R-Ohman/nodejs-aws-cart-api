import {
  Controller,
  Get,
  Delete,
  Put,
  Body,
  Req,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { BasicAuthGuard } from '../auth';
import { OrderService } from '../order';
import { OrderEntity } from '../order/entities/order.entity';
import { AppRequest, getUserIdFromRequest } from '../shared';
import { CartService } from './services';
import { CartItem } from './models';
import { CartItemEntity } from './entities/cart-item.entity';
import { CreateOrderDto, PutCartPayload } from '../order/type';

function toCartItems(items: CartItemEntity[] = []): CartItem[] {
  return items.map((item) => ({
    product: {
      id: item.product_id,
      title: '',
      description: '',
      price: 0,
    },
    count: item.count,
  }));
}

@Controller('api/profile/cart')
export class CartController {
  constructor(
    private cartService: CartService,
    private orderService: OrderService,
  ) {}

  @UseGuards(BasicAuthGuard)
  @Get()
  async findUserCart(@Req() req: AppRequest): Promise<CartItem[]> {
    const cart = await this.cartService.findOrCreateByUserId(
      getUserIdFromRequest(req),
    );

    return toCartItems(cart.items);
  }

  @UseGuards(BasicAuthGuard)
  @Put()
  async updateUserCart(
    @Req() req: AppRequest,
    @Body() body: PutCartPayload,
  ): Promise<CartItem[]> {
    const cart = await this.cartService.updateByUserId(
      getUserIdFromRequest(req),
      body,
    );

    return toCartItems(cart.items);
  }

  @UseGuards(BasicAuthGuard)
  @Delete()
  @HttpCode(HttpStatus.OK)
  async clearUserCart(@Req() req: AppRequest) {
    await this.cartService.removeByUserId(getUserIdFromRequest(req));
  }

  @UseGuards(BasicAuthGuard)
  @Put('order')
  async checkout(@Req() req: AppRequest, @Body() body: CreateOrderDto) {
    const userId = getUserIdFromRequest(req);
    const order = await this.cartService.checkout(userId, body);

    return { order };
  }

  @UseGuards(BasicAuthGuard)
  @Get('order')
  getOrder(): Promise<OrderEntity[]> {
    return this.orderService.getAll();
  }
}
