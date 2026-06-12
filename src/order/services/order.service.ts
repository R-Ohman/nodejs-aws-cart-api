import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { OrderEntity } from '../entities/order.entity';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
  ) {}

  getAll(): Promise<OrderEntity[]> {
    return this.orderRepository.find();
  }

  findById(orderId: string): Promise<OrderEntity | null> {
    return this.orderRepository.findOne({ where: { id: orderId } });
  }

  create(data: Partial<OrderEntity>): Promise<OrderEntity> {
    const order = this.orderRepository.create(data);

    return this.orderRepository.save(order);
  }

  async update(orderId: string, data: Partial<OrderEntity>): Promise<void> {
    const order = await this.findById(orderId);

    if (!order) {
      throw new NotFoundException('Order does not exist.');
    }

    await this.orderRepository.update(orderId, data);
  }
}
