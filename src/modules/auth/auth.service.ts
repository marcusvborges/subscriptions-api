import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';
import { HashService } from '../hash/hash.service';
import { RegisterDto } from './dto/register.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { RefreshToken } from './entities/refresh-token.entity';
import { Repository } from 'typeorm';
import { ResponseUserDto } from '../user/dto/response-user.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { TypedConfigService } from '../config/typed-config.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
    private readonly hashService: HashService,
    private readonly configService: TypedConfigService,
  ) {}

  async login(loginDto: LoginDto) {
    const standardizedEmail = loginDto.email.trim().toLowerCase();

    const user = await this.validateUserCredentials(
      standardizedEmail,
      loginDto.password,
    );

    const { accessToken, refreshToken, refreshExpires } =
      this.generateTokens(user);

    const hashRefresh = await this.hashService.hash(refreshToken);

    const refreshEntity = this.refreshTokenRepository.create({
      token: hashRefresh,
      expiresAt: refreshExpires,
      revoked: false,
      user,
    });

    await this.refreshTokenRepository.save(refreshEntity);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    };
  }

  async register(registerDto: RegisterDto) {
    return await this.userService.create({
      ...registerDto,
    });
  }

  async logout(userId: string) {
    await this.refreshTokenRepository
      .createQueryBuilder()
      .update()
      .set({ revoked: true })
      .where('userId = :userId', { userId })
      .andWhere('revoked = :revoked', { revoked: false })
      .execute();

    return { message: 'User logged out of all devices' };
  }

  async getProfile(userId: string) {
    const user = await this.userService.findOne(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    };
  }

  private async validateUserCredentials(
    email: string,
    password: string,
  ): Promise<User> {
    const user = await this.userService.findByEmailWithPassword(email);
    if (!user || !(await this.hashService.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user;
  }

  async refreshToken(token: string) {
    if (!token) throw new UnauthorizedException('No refresh token provided');
    try {
      const payload = this.jwtService.verify<JwtPayload>(token);
      const user = await this.userService.findOne(payload.sub);

      if (!user) throw new UnauthorizedException('Invalid refresh token');

      const refreshEntity = await this.refreshTokenRepository.find({
        where: { user: { id: user.id }, revoked: false },
      });

      const validToken = await this.findValidToken(token, refreshEntity);

      if (!validToken) throw new UnauthorizedException('Invalid token');

      validToken.revoked = true;
      await this.refreshTokenRepository.save(validToken);

      const {
        accessToken,
        refreshToken: newToken,
        refreshExpires,
      } = this.generateTokens(user);

      const hasToken = await this.hashService.hash(newToken);

      await this.refreshTokenRepository.save(
        this.refreshTokenRepository.create({
          token: hasToken,
          expiresAt: refreshExpires,
          revoked: false,
          user,
        }),
      );

      return {
        accessToken,
        refreshToken: newToken,
        refreshExpires,
      };
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async findValidToken(
    recivedToken: string,
    storedToken: RefreshToken[],
  ): Promise<RefreshToken | null> {
    for (const stored of storedToken) {
      const isMatch = await this.hashService.compare(
        recivedToken,
        stored.token,
      );
      if (isMatch && stored.expiresAt > new Date()) {
        return stored;
      }
    }
    return null;
  }

  private generateTokens(user: ResponseUserDto) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessExpiration = Number(
      this.configService.get('JWT_ACCESS_EXPIRATION'),
    );

    const refreshExpiration = Number(
      this.configService.get('JWT_REFRESH_EXPIRATION'),
    );

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: accessExpiration,
    });

    const refreshToken = this.jwtService.sign(
      {
        sub: user.id,
      },
      {
        expiresIn: refreshExpiration,
      },
    );

    const refreshExpires = new Date(Date.now() + refreshExpiration * 1000);

    return {
      accessToken,
      refreshToken,
      refreshExpires,
    };
  }
}
