import { Injectable, BadRequestException, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email: dto.email }, { username: dto.username }] },
    });
    if (existing) {
      throw new ConflictException('Email or username already taken');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        username: dto.username,
        passwordHash,
      },
    });

    const token = this.jwtService.sign({ sub: user.id, role: user.role });
    return { token, user: this.sanitize(user) };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.jwtService.sign({ sub: user.id, role: user.role });
    return { token, user: this.sanitize(user) };
  }

  async discordCallback(profile: any) {
    let user = await this.prisma.user.findUnique({ where: { discordId: profile.id } });

    if (!user) {
      const username = `discord_${profile.username}`.slice(0, 20);
      user = await this.prisma.user.create({
        data: {
          email: profile.email || `${profile.id}@discord.invalid`,
          username,
          discordId: profile.id,
          emailVerified: !!profile.email,
        },
      });
    }

    const token = this.jwtService.sign({ sub: user.id, role: user.role });
    return { token, user: this.sanitize(user) };
  }

  async generateLinkCode(userId: string) {
    const code = randomBytes(4).toString('hex').toUpperCase();
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await this.prisma.user.update({
      where: { id: userId },
      data: { linkCode: code, linkCodeExpiry: expiry },
    });

    return { code, expiresAt: expiry };
  }

  private sanitize(user: any) {
    const { passwordHash, twoFactorSecret, linkCode, ...rest } = user;
    return rest;
  }
}
