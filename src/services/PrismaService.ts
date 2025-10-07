import { Service } from '@tsed/common';
import { PrismaClient } from '@prisma/client';

@Service()
export class PrismaService extends PrismaClient {
  constructor() {
    super();
  }
}