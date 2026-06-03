import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';

import { AuthService } from './auth.service';
import { RefreshToken } from './entities/refresh-token.entity';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { HashService } from '../hash/hash.service';

import { User } from '../user/entities/user.entity';
import { Role } from '../user/enum/role.enum';

describe('AuthService', () => {
  let service: AuthService;

  let mockRefreshTokenRepository: Record<string, jest.Mock>;
  let mockJwtService: Record<string, jest.Mock>;
  let mockUserService: Record<string, jest.Mock>;
  let mockHashService: Record<string, jest.Mock>;

  const createMockUser = (overrides: Partial<User> = {}): User => ({
    id: 'user-001',
    fullName: 'Marcus',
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

  const createMockRefreshToken = (
    overrides: Partial<RefreshToken> = {},
  ): RefreshToken => ({
    id: 'refresh-001',
    token: 'hashed-refresh-token',
    expiresAt: new Date(Date.now() + 86400000),
    revoked: false,
    user: createMockUser(),
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    ...overrides,
  });

  beforeEach(async () => {
    mockRefreshTokenRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    mockJwtService = {
      sign: jest.fn(),
      verify: jest.fn(),
    };

    mockUserService = {
      create: jest.fn(),
      findOne: jest.fn(),
      findByEmailWithPassword: jest.fn(),
    };

    mockHashService = {
      hash: jest.fn(),
      compare: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(RefreshToken),
          useValue: mockRefreshTokenRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: UserService,
          useValue: mockUserService,
        },
        {
          provide: HashService,
          useValue: mockHashService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);

    jest.clearAllMocks();
  });

  describe('Login', () => {
    it('should login successfully', async () => {
      const user = createMockUser();

      mockUserService.findByEmailWithPassword.mockResolvedValue(user);

      mockHashService.compare.mockResolvedValue(true);

      mockJwtService.sign
        .mockReturnValueOnce('access-token')
        .mockReturnValueOnce('refresh-token');

      mockHashService.hash.mockResolvedValue('hashed-refresh-token');

      const refreshEntity = createMockRefreshToken();

      mockRefreshTokenRepository.create.mockReturnValue(refreshEntity);

      mockRefreshTokenRepository.save.mockResolvedValue(refreshEntity);

      const result = await service.login({
        email: 'marcus@email.com',
        password: '123456',
      });

      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe('refresh-token');

      expect(result.user.id).toBe(user.id);
      expect(result.user.email).toBe(user.email);

      expect(mockRefreshTokenRepository.save).toHaveBeenCalled();
    });

    it('should normalize email before lookup', async () => {
      const user = createMockUser();

      mockUserService.findByEmailWithPassword.mockResolvedValue(user);

      mockHashService.compare.mockResolvedValue(true);

      mockJwtService.sign
        .mockReturnValueOnce('access-token')
        .mockReturnValueOnce('refresh-token');

      mockHashService.hash.mockResolvedValue('hashed-refresh-token');

      mockRefreshTokenRepository.create.mockReturnValue(
        createMockRefreshToken(),
      );

      mockRefreshTokenRepository.save.mockResolvedValue(
        createMockRefreshToken(),
      );

      await service.login({
        email: '  MARCUS@EMAIL.COM  ',
        password: '123456',
      });

      expect(mockUserService.findByEmailWithPassword).toHaveBeenCalledWith(
        'marcus@email.com',
      );
    });

    it('should throw UnauthorizedException when user does not exist', async () => {
      mockUserService.findByEmailWithPassword.mockResolvedValue(null);

      await expect(
        service.login({
          email: 'marcus@email.com',
          password: '123456',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when password is invalid', async () => {
      mockUserService.findByEmailWithPassword.mockResolvedValue(
        createMockUser(),
      );

      mockHashService.compare.mockResolvedValue(false);

      await expect(
        service.login({
          email: 'marcus@email.com',
          password: 'wrong-password',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should store hashed refresh token', async () => {
      const user = createMockUser();

      mockUserService.findByEmailWithPassword.mockResolvedValue(user);

      mockHashService.compare.mockResolvedValue(true);

      mockJwtService.sign
        .mockReturnValueOnce('access-token')
        .mockReturnValueOnce('refresh-token');

      mockHashService.hash.mockResolvedValue('hashed-refresh-token');

      mockRefreshTokenRepository.create.mockReturnValue(
        createMockRefreshToken(),
      );

      mockRefreshTokenRepository.save.mockResolvedValue(
        createMockRefreshToken(),
      );

      await service.login({
        email: 'marcus@email.com',
        password: '123456',
      });

      expect(mockHashService.hash).toHaveBeenCalledWith('refresh-token');
    });
  });

  describe('Register', () => {
    it('should delegate registration to userService', async () => {
      const response = {
        id: 'user-001',
        fullName: 'Marcus',
        email: 'marcus@email.com',
        role: Role.USER,
      };

      mockUserService.create.mockResolvedValue(response);

      const result = await service.register({
        fullName: 'Marcus',
        email: 'marcus@email.com',
        password: '123456',
      });

      expect(mockUserService.create).toHaveBeenCalled();

      expect(result).toEqual(response);
    });
  });

  describe('Logout', () => {
    it('should revoke all refresh tokens', async () => {
      const execute = jest.fn();

      const andWhere = jest.fn().mockReturnValue({
        execute,
      });

      const where = jest.fn().mockReturnValue({
        andWhere,
      });

      const set = jest.fn().mockReturnValue({
        where,
      });

      const update = jest.fn().mockReturnValue({
        set,
      });

      mockRefreshTokenRepository.createQueryBuilder.mockReturnValue({
        update,
      });

      await service.logout('user-001');

      expect(update).toHaveBeenCalled();

      expect(set).toHaveBeenCalledWith({
        revoked: true,
      });

      expect(execute).toHaveBeenCalled();
    });

    it('should return success message', async () => {
      const execute = jest.fn();

      mockRefreshTokenRepository.createQueryBuilder.mockReturnValue({
        update: () => ({
          set: () => ({
            where: () => ({
              andWhere: () => ({
                execute,
              }),
            }),
          }),
        }),
      });

      const result = await service.logout('user-001');

      expect(result).toEqual({
        message: 'User logged out of all devices',
      });
    });
  });
});
