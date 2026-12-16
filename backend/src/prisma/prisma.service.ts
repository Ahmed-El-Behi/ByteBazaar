import 'dotenv/config';
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import { LIVE_LOG, sqlLiveLog } from '../common/live-log';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL as string,
    });
    super({
      adapter,
      // Journal en direct (LIVE_LOG=1) : chaque requête SQL envoyée à la base
      ...(LIVE_LOG
        ? { log: [{ emit: 'event' as const, level: 'query' as const }] }
        : {}),
    });
    if (LIVE_LOG)
      (
        this as unknown as {
          $on(event: 'query', listener: typeof sqlLiveLog): void;
        }
      ).$on('query', sqlLiveLog);
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
