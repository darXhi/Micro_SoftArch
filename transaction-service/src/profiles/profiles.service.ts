import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';

@Injectable()
export class ProfilesService {
  private authServiceUrl =
    process.env.AUTH_SERVICE_URL || 'http://localhost:3001';

  constructor(private prisma: PrismaService) {}

  async getProfile(userId: number) {
    try {
      const res = await axios.get(
        `${this.authServiceUrl}/auth/profile/${userId}`,
      );
      return res.data;
    } catch (e) {
      throw new NotFoundException('User not found');
    }
  }
}
