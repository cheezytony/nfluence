import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Brand } from './brand.entity';
import { User } from '../user/user.entity';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';

@Injectable()
export class BrandService {
  constructor(
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createBrandDto: CreateBrandDto, userId: string): Promise<Brand> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const brand = this.brandRepository.create({
      ...createBrandDto,
      createdById: userId,
      createdBy: user,
    });

    return this.brandRepository.save(brand);
  }

  async findAllByUser(userId: string): Promise<Brand[]> {
    return this.brandRepository.find({
      where: { createdById: userId },
      relations: ['assets', 'createdBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Brand> {
    const brand = await this.brandRepository.findOne({
      where: { id, createdById: userId },
      relations: ['assets', 'createdBy'],
    });

    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    return brand;
  }

  async update(id: string, updateBrandDto: UpdateBrandDto, userId: string): Promise<Brand> {
    const brand = await this.findOne(id, userId);

    Object.assign(brand, updateBrandDto);
    return this.brandRepository.save(brand);
  }

  async remove(id: string, userId: string): Promise<void> {
    const brand = await this.findOne(id, userId);
    await this.brandRepository.remove(brand);
  }

  async findById(id: string): Promise<Brand | null> {
    return this.brandRepository.findOne({
      where: { id },
      relations: ['assets', 'createdBy'],
    });
  }

  async findAllSharedBrands(userId: string): Promise<Brand[]> {
    // Find brands shared with campaigns the user is a member of
    const brands = await this.brandRepository
      .createQueryBuilder('brand')
      .innerJoin('brand.assets', 'asset')
      .innerJoin('asset.campaigns', 'campaign')
      .innerJoin('campaign.members', 'member')
      .where('member.userId = :userId', { userId })
      .andWhere('brand.createdById != :userId', { userId })
      .leftJoinAndSelect('brand.assets', 'allAssets')
      .leftJoinAndSelect('brand.createdBy', 'createdBy')
      .getMany();

    return brands;
  }

  async getBrandStatistics(
    brandId: string,
    userId: string,
  ): Promise<{
    totalAssets: number;
    assetsByType: Record<string, number>;
    campaignsShared: number;
  }> {
    const brand = await this.findOne(brandId, userId);

    const totalAssets = brand.assets.length;
    const assetsByType = brand.assets.reduce(
      (acc, asset) => {
        acc[asset.type] = (acc[asset.type] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    // Count campaigns this brand is shared with
    const campaignCount = await this.brandRepository
      .createQueryBuilder('brand')
      .innerJoin('brand.assets', 'asset')
      .innerJoin('asset.campaigns', 'campaign')
      .where('brand.id = :brandId', { brandId })
      .select('COUNT(DISTINCT campaign.id)', 'count')
      .getRawOne<{ count: string }>();

    return {
      totalAssets,
      assetsByType,
      campaignsShared: parseInt(campaignCount?.count || '0', 10),
    };
  }
}
