import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'orders' })
export class OrderEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'user_id' })
  user_id: string;

  @Column({ type: 'uuid', name: 'cart_id' })
  cart_id: string;

  @Column({ type: 'jsonb', nullable: true })
  payment: Record<string, unknown>;

  @Column({ type: 'jsonb', nullable: true })
  delivery: Record<string, unknown>;

  @Column({ type: 'text', nullable: true })
  comments: string;

  @Column({ type: 'text', default: 'ORDERED' })
  status: string;

  @Column({ type: 'numeric', default: 0 })
  total: number;
}
