import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.userRepository.create(createUserDto);
    return this.userRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.find({
      relations: ['contents', 'brands', 'userPlans'],
    });
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['contents', 'brands', 'userPlans'],
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      relations: ['contents', 'brands', 'userPlans'],
    });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { username },
      relations: ['contents', 'brands', 'userPlans'],
    });
  }

  async findByRole(role: UserRole): Promise<User[]> {
    return this.userRepository.find({
      where: { role },
      relations: ['contents', 'brands', 'userPlans'],
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto, currentUser?: User): Promise<User> {
    const user = await this.findOne(id);

    // Check if user can update this profile (own profile or admin)
    if (currentUser && currentUser.id !== id && currentUser.role !== UserRole.SME) {
      throw new ForbiddenException('You can only update your own profile');
    }

    // Prevent role changes unless current user is SME
    if (updateUserDto.role && currentUser && currentUser.role !== UserRole.SME) {
      throw new ForbiddenException('Only SMEs can change user roles');
    }

    Object.assign(user, updateUserDto);
    return this.userRepository.save(user);
  }

  async remove(id: string, currentUser?: User): Promise<void> {
    const user = await this.findOne(id);

    // Check if user can delete this profile (own profile or admin)
    if (currentUser && currentUser.id !== id && currentUser.role !== UserRole.SME) {
      throw new ForbiddenException('You can only delete your own profile');
    }

    await this.userRepository.remove(user);
  }

  // Role-based access control helpers
  async canAccessResource(userId: string, resourceOwnerId: string): Promise<boolean> {
    // Users can access their own resources
    if (userId === resourceOwnerId) {
      return true;
    }

    // SMEs can access any resource
    const user = await this.findOne(userId);
    return user.role === UserRole.SME;
  }

  async canManageUsers(userId: string): Promise<boolean> {
    const user = await this.findOne(userId);
    return user.role === UserRole.SME;
  }

  async canCreateCampaigns(userId: string): Promise<boolean> {
    const user = await this.findOne(userId);
    return user.role === UserRole.SME;
  }

  canGenerateAI(): boolean {
    // All users can generate AI content (subject to plan limits)
    return true;
  }

  // Get user profile without sensitive information
  async getProfile(id: string): Promise<Partial<User>> {
    const user = await this.findOne(id);
    const { password: _, ...profile } = user;
    void _;
    return profile;
  }
}
