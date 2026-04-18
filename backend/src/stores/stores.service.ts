import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from './store.entity';
import { Rating } from '../ratings/rating.entity';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store) private storeRepo: Repository<Store>,
    @InjectRepository(Rating) private ratingRepo: Repository<Rating>,
  ) {}

  async findAll(
    filters?: { name?: string; address?: string },
    sort?: { field: string; order: 'ASC' | 'DESC' },
    userId?: string,
  ) {
    const query = this.storeRepo.createQueryBuilder('store')
      .leftJoinAndSelect('store.owner', 'owner');

    if (filters?.name) query.andWhere('LOWER(store.name) LIKE LOWER(:name)', { name: `%${filters.name}%` });
    if (filters?.address) query.andWhere('LOWER(store.address) LIKE LOWER(:address)', { address: `%${filters.address}%` });

    const allowedFields = ['name', 'email', 'address', 'createdAt'];
    if (sort?.field && allowedFields.includes(sort.field)) {
      query.orderBy(`store.${sort.field}`, sort.order || 'ASC');
    } else {
      query.orderBy('store.createdAt', 'DESC');
    }

    const stores = await query.getMany();

    const storesWithRatings = await Promise.all(
      stores.map(async (store) => {
        const ratings = await this.ratingRepo.find({ where: { storeId: store.id } });
        const avgRating = ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r.value, 0) / ratings.length
          : null;

        let userRating = null;
        if (userId) {
          const found = ratings.find(r => r.userId === userId);
          userRating = found ? found.value : null;
        }

        const { owner, ...storeData } = store;
        return { ...storeData, avgRating, userRating };
      })
    );

    return storesWithRatings;
  }

  async findOne(id: string) {
    const store = await this.storeRepo.findOne({ where: { id }, relations: ['owner'] });
    if (!store) throw new NotFoundException('Store not found');
    const ratings = await this.ratingRepo.find({ where: { storeId: id }, relations: ['user'] });
    const avgRating = ratings.length > 0
      ? ratings.reduce((sum, r) => sum + r.value, 0) / ratings.length
      : null;
    return { ...store, avgRating, ratings };
  }

  async create(dto: any) {
    const existing = await this.storeRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Store email already in use');
    const store = this.storeRepo.create(dto);
    return this.storeRepo.save(store);
  }

  async findByOwner(ownerId: string) {
    const store = await this.storeRepo.findOne({ where: { ownerId } });
    if (!store) throw new NotFoundException('Store not found for this owner');

    const ratings = await this.ratingRepo.find({
      where: { storeId: store.id },
      relations: ['user'],
    });

    const avgRating = ratings.length > 0
      ? ratings.reduce((sum, r) => sum + r.value, 0) / ratings.length
      : null;

    const ratingsList = ratings.map(r => ({
      id: r.id,
      value: r.value,
      createdAt: r.createdAt,
      user: r.user ? { id: r.user.id, name: r.user.name, email: r.user.email } : null,
    }));

    return { ...store, avgRating, ratings: ratingsList };
  }
}
