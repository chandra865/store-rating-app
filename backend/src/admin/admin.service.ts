import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../users/user.entity';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Store) private storeRepo: Repository<Store>,
    @InjectRepository(Rating) private ratingRepo: Repository<Rating>,
  ) {}

  async getDashboardStats() {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      this.userRepo.count(),
      this.storeRepo.count(),
      this.ratingRepo.count(),
    ]);
    return { totalUsers, totalStores, totalRatings };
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

  async createStore(dto: any) {
    const existing = await this.storeRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Store email already in use');

    // If ownerId provided, validate and assign
    if (dto.ownerId) {
      const owner = await this.userRepo.findOne({ where: { id: dto.ownerId } });
      if (owner) {
        owner.role = UserRole.STORE_OWNER;
        await this.userRepo.save(owner);
      }
    }

    const store = this.storeRepo.create(dto);
    return this.storeRepo.save(store);
  }

  async getAllStores(
    filters?: { name?: string; email?: string; address?: string },
    sort?: { field: string; order: 'ASC' | 'DESC' },
  ) {
    const query = this.storeRepo.createQueryBuilder('store')
      .leftJoinAndSelect('store.owner', 'owner');

    if (filters?.name) query.andWhere('LOWER(store.name) LIKE LOWER(:name)', { name: `%${filters.name}%` });
    if (filters?.email) query.andWhere('LOWER(store.email) LIKE LOWER(:email)', { email: `%${filters.email}%` });
    if (filters?.address) query.andWhere('LOWER(store.address) LIKE LOWER(:address)', { address: `%${filters.address}%` });

    const allowedFields = ['name', 'email', 'address', 'createdAt'];
    if (sort?.field && allowedFields.includes(sort.field)) {
      query.orderBy(`store.${sort.field}`, sort.order || 'ASC');
    } else {
      query.orderBy('store.createdAt', 'DESC');
    }

    const stores = await query.getMany();

    return Promise.all(
      stores.map(async (store) => {
        const ratings = await this.ratingRepo.find({ where: { storeId: store.id } });
        const avgRating = ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r.value, 0) / ratings.length
          : null;
        return { ...store, avgRating };
      })
    );
  }

  async getAllUsers(
    filters?: { name?: string; email?: string; address?: string; role?: string },
    sort?: { field: string; order: 'ASC' | 'DESC' },
  ) {
    const query = this.userRepo.createQueryBuilder('user');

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
}
