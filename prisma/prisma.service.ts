import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@repo/db';
import { createTransactionExtension } from '../transaction/transaction.extension';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super();
    const baseClient = new PrismaClient();
    const extendedClient = baseClient.$extends(createTransactionExtension());

    // Return a proxy that forwards all property access to the extended client
    return new Proxy(this, {
      get(target, prop, receiver) {
        // If the property exists on the target (this class), return it
        if (
          prop in target &&
          typeof prop === 'string' &&
          ['onModuleInit', 'onModuleDestroy'].includes(prop)
        ) {
          return Reflect.get(target, prop, receiver);
        }
        // Otherwise, forward to the extended client
        return (extendedClient as any)[prop];
      },
    }) as any;
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
