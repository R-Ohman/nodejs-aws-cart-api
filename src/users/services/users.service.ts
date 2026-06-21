import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../models';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepository: Repository<UserEntity>,
  ) {}

  async findOne(name: string): Promise<User> {
    return this.usersRepository.findOne({ where: { name } });
  }

  async createOne({ name, email, password }: User): Promise<User> {
    const newUser = this.usersRepository.create({ name, email, password });

    return this.usersRepository.save(newUser);
  }
}
