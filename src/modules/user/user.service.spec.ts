import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';

import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { Role } from './enum/role.enum';

describe('UserService', () => {
  let service: UserService;

  let mockUserRepository: Record<string, jest.Mock>;
  let mockHashService: Record<string, jest.Mock>;

  const createMockUser = (overrides: Partial<User> = {}): User => ({
    id: 'user-001',
    fullName: 'Marcus Silva',
    email: 'marcus@email.com',
    password: 'hashed-password',
    role: Role.USER,
    subscriptions: [],
    auths: [],
    refreshTokens: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    ...overrides,
  });

  beforeEach(async () => {
    mockUserRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      softRemove: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    mockHashService = {
      hash: jest.fn(),
      compare: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: 'HashService',
          useValue: mockHashService,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);

    jest.clearAllMocks();
  });

  describe('Create User', () => {
    it('should create a user successfully', async () => {
      const createUserDto = {
        fullName: 'Marcus Silva',
        email: 'marcus@email.com',
        password: '123456',
      };

      const savedUser = createMockUser();

      mockUserRepository.findOne.mockResolvedValue(null);
      mockHashService.hash.mockResolvedValue('hashed-password');
      mockUserRepository.create.mockReturnValue(savedUser);
      mockUserRepository.save.mockResolvedValue(savedUser);

      const result = await service.create(createUserDto);

      expect(result).toBeDefined();
      expect(result.id).toBe(savedUser.id);
      expect(result.email).toBe(savedUser.email);

      expect(mockHashService.hash).toHaveBeenCalledWith('123456');
      expect(mockUserRepository.save).toHaveBeenCalled();
    });

    it('should normalize email before creating user', async () => {
      const createUserDto = {
        fullName: 'Marcus Silva',
        email: '  Marcus@Email.Com ',
        password: '123456',
      };

      const savedUser = createMockUser();

      mockUserRepository.findOne.mockResolvedValue(null);
      mockHashService.hash.mockResolvedValue('hashed-password');

      mockUserRepository.create.mockReturnValue(savedUser);
      mockUserRepository.save.mockResolvedValue(savedUser);

      await service.create(createUserDto);

      expect(mockUserRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'marcus@email.com',
        }),
      );
    });

    it('should throw ConflictException when email already exists', async () => {
      const createUserDto = {
        fullName: 'Marcus Silva',
        email: 'marcus@email.com',
        password: '123456',
      };

      mockUserRepository.findOne.mockResolvedValue(createMockUser());

      await expect(service.create(createUserDto)).rejects.toThrow(
        ConflictException,
      );

      expect(mockUserRepository.save).not.toHaveBeenCalled();
    });

    it('should hash password before saving user', async () => {
      const createUserDto = {
        fullName: 'Marcus Silva',
        email: 'marcus@email.com',
        password: '123456',
      };

      mockUserRepository.findOne.mockResolvedValue(null);
      mockHashService.hash.mockResolvedValue('hashed-password');

      mockUserRepository.create.mockReturnValue(createMockUser());
      mockUserRepository.save.mockResolvedValue(createMockUser());

      await service.create(createUserDto);

      expect(mockHashService.hash).toHaveBeenCalledWith('123456');
    });
  });

  describe('Find One User', () => {
    it('should return user by id', async () => {
      const user = createMockUser();

      mockUserRepository.findOne.mockResolvedValue(user);

      const result = await service.findOne(user.id);

      expect(result.id).toBe(user.id);
      expect(result.email).toBe(user.email);
      expect(result.role).toBe(user.role);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('Find By Email', () => {
    it('should find user by email', async () => {
      const user = createMockUser();

      mockUserRepository.findOne.mockResolvedValue(user);

      const result = await service.findByEmail(user.email);

      expect(result).toEqual(user);
    });

    it('should normalize email before lookup', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await service.findByEmail('  Marcus@Email.Com ');

      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: {
          email: 'marcus@email.com',
        },
      });
    });

    it('should return null when user is not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      const result = await service.findByEmail('notfound@email.com');

      expect(result).toBeNull();
    });
  });

  describe('Find By Email With Password', () => {
    it('should return user including password', async () => {
      const user = createMockUser();

      const mockQueryBuilder = {
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(user),
      };

      mockUserRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.findByEmailWithPassword(user.email);

      expect(result).toEqual(user);
      expect(mockQueryBuilder.addSelect).toHaveBeenCalledWith('user.password');
    });

    it('should normalize email before lookup', async () => {
      const mockQueryBuilder = {
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn(),
      };

      mockUserRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      await service.findByEmailWithPassword('  Marcus@Email.Com ');

      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'user.email = :email',
        {
          email: 'marcus@email.com',
        },
      );
    });
  });

  describe('Update User', () => {
    it('should update fullName successfully', async () => {
      const user = createMockUser();

      mockUserRepository.findOne.mockResolvedValue(user);

      mockUserRepository.save.mockResolvedValue({
        ...user,
        fullName: 'Updated Name',
      });

      const result = await service.update(user.id, {
        fullName: 'Updated Name',
      });

      expect(result.fullName).toBe('Updated Name');
    });

    it('should update and normalize email', async () => {
      const user = createMockUser();

      mockUserRepository.findOne.mockResolvedValueOnce(user);
      mockUserRepository.findOne.mockResolvedValueOnce(null);

      mockUserRepository.save.mockResolvedValue({
        ...user,
        email: 'new@email.com',
      });

      const result = await service.update(user.id, {
        email: ' New@Email.Com ',
      });

      expect(result.email).toBe('new@email.com');
    });

    it('should throw ConflictException when new email already exists', async () => {
      const user = createMockUser();

      mockUserRepository.findOne.mockResolvedValueOnce(user);
      mockUserRepository.findOne.mockResolvedValueOnce(
        createMockUser({
          id: 'another-user',
        }),
      );

      await expect(
        service.update(user.id, {
          email: 'existing@email.com',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should throw NotFoundException when updating non-existent user', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('invalid-id', {
          fullName: 'Updated',
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('Remove User', () => {
    it('should soft remove user successfully', async () => {
      const user = createMockUser();

      mockUserRepository.findOne.mockResolvedValue(user);
      mockUserRepository.softRemove.mockResolvedValue(user);

      const result = await service.remove(user.id);

      expect(result).toEqual({
        message: 'User deactivated',
      });

      expect(mockUserRepository.softRemove).toHaveBeenCalledWith(user);
    });

    it('should throw NotFoundException when user does not exist', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('invalid-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
