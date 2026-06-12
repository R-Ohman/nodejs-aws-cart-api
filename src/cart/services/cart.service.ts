import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import { CartStatuses } from '../models';
import { CartEntity } from '../entities/cart.entity';
import { CartItemEntity } from '../entities/cart-item.entity';
import { OrderEntity } from '../../order/entities/order.entity';
import { calculateCartTotal } from '../models-rules';
import { CreateOrderDto, PutCartPayload } from '../../order/type';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartEntity)
    private readonly cartRepository: Repository<CartEntity>,
    @InjectRepository(CartItemEntity)
    private readonly cartItemRepository: Repository<CartItemEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async findByUserId(userId: string): Promise<CartEntity | null> {
    return this.cartRepository.findOne({
      where: { user_id: userId, status: CartStatuses.OPEN },
    });
  }

  async createByUserId(user_id: string): Promise<CartEntity> {
    const cart = this.cartRepository.create({
      user_id,
      status: CartStatuses.OPEN,
      items: [],
    });

    return this.cartRepository.save(cart);
  }

  async findOrCreateByUserId(userId: string): Promise<CartEntity> {
    const cart = await this.findByUserId(userId);

    return cart ?? this.createByUserId(userId);
  }

  async updateByUserId(
    userId: string,
    { product, count }: PutCartPayload,
  ): Promise<CartEntity> {
    const cart = await this.findOrCreateByUserId(userId);

    const existing = await this.cartItemRepository.findOne({
      where: { cart_id: cart.id, product_id: product.id },
    });

    if (count === 0) {
      if (existing) {
        await this.cartItemRepository.remove(existing);
      }
    } else if (existing) {
      existing.count = count;
      await this.cartItemRepository.save(existing);
    } else {
      await this.cartItemRepository.save(
        this.cartItemRepository.create({
          cart_id: cart.id,
          product_id: product.id,
          count,
        }),
      );
    }

    return this.findOrCreateByUserId(userId);
  }

  async removeByUserId(userId: string): Promise<void> {
    const cart = await this.findByUserId(userId);

    if (cart) {
      await this.cartRepository.remove(cart);
    }
  }

  async checkout(userId: string, body: CreateOrderDto): Promise<OrderEntity> {
    return this.dataSource.transaction(async (manager) => {
      const cart = await manager.findOne(CartEntity, {
        where: { user_id: userId, status: CartStatuses.OPEN },
      });

      if (!cart || !cart.items?.length) {
        throw new BadRequestException('Cart is empty');
      }

      const total = calculateCartTotal(
        cart.items.map((item) => ({
          product: {
            id: item.product_id,
            title: '',
            description: '',
            price: 0,
          },
          count: item.count,
        })),
      );

      const order = manager.create(OrderEntity, {
        user_id: userId,
        cart_id: cart.id,
        payment: (body as any).payment ?? {},
        delivery: (body.address as unknown as Record<string, unknown>) ?? {},
        comments: body.address?.comment ?? '',
        status: 'ORDERED',
        total,
      });

      const savedOrder = await manager.save(OrderEntity, order);

      cart.status = CartStatuses.ORDERED;
      await manager.save(CartEntity, cart);

      return savedOrder;
    });
  }
}
