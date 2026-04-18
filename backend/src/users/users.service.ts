import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from './user.entity';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Store) private storeRepo: Repository<Store>,
    @InjectRepository(Rating) private ratingRepo: Repository<Rating>,
  ) {}

  async findAll(filters?: { name?: string; email?: string; address?: string; role?: string }, sort?: { field: string; order: 'ASC' | 'DESC' }) {
    const query = this.userRepo.createQueryBuilder('user')
      .leftJoinAndSelect('user.store', 'store');

    if (filters?.name) query.andWhere('LOWER(user.name) LIKE LOWER(:name)', { name: `%${filters.name}%` });
    if (filters?.email) query.andWhere('LOWER(user.email) LIKE LOWER(:email)', { email: `%${filters.email}%` });
    if (filters?.address) query.andWhere('LOWER(user.address) LIKE LOWER(:address)', { address: `%${filters.address}%` });
    if (filters?.role) query.andWhere('user.role = :role', { role: filters.role });

    const allowedFields = ['name', 'email', 'address', 'role', 'createdAt'];
    if (sort?.field && allowedFields.includes(sort.field)) {
      query.orderBy(`user.${sort.field}`, sort.order || 'ASC');
    } else {
      query.orderBy('user.createdAt', 'DESC');
    }

    const users = await query.getMany();
    return users.map(({ password, ...u }) => u);
  }

  async findOne(id: string) {
    const user = await this.userRepo.findOne({ where: { id }, relations: ['store'] });
    if (!user) throw new NotFoundException('User not found');
    const { password, ...result } = user;

    let avgRating = null;
    if (user.role === UserRole.STORE_OWNER && user.store) {
      const ratings = await this.ratingRepo.find({ where: { storeId: user.store.id } });
      if (ratings.length > 0) {
        avgRating = ratings.reduce((sum, r) => sum + r.value, 0) / ratings.length;
      }
    }

    return { ...result, avgRating };
  }

  async createUser(dto: any) {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already in use');
    const hashed = await bcrypt.hash(dto.password, 10);
    const user = this.userRepo.create({ ...dto, password: hashed });
    const saved = await this.userRepo.save(user) as any;
    const { password, ...result } = saved;
    return result;
  }
}
