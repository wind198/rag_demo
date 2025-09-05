import {
  checkShouldAddDeletedAtForModel,
  checkShouldAddDeletedAtForRelation,
} from '@web_api/common/helpers/prisma';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from 'generated/prisma';
import { isEmpty, set } from 'lodash';
import { isDev } from 'share/constants/config';

@Injectable()
export class PrismaService implements OnModuleInit {
  prisma: PrismaClient;

  constructor() {
    const updateIncludeToApplyDeletedAt = (args: any) => {
      if (!isEmpty(args.include)) {
        for (const key in args.include) {
          const includeValue = args.include[key];
          if (!includeValue) continue;
          if (checkShouldAddDeletedAtForRelation(key, includeValue)) {
            if (typeof includeValue !== 'object') {
              args.include[key] = {} as any;
            }
            set(args, `include.${key}.where.deletedAt`, null);
          }
        }
      }
    };

    this.prisma = new PrismaClient({
      log: isDev() ? ['query', 'info', 'warn', 'error'] : ['error', 'warn'],
    }).$extends({
      query: {
        $allModels: {
          update: async ({ model, args, operation, query }) => {
            if (checkShouldAddDeletedAtForModel(model as any, args)) {
              args.where = {
                ...args.where,
                // @ts-expect-error - soft deleted at
                deletedAt: null,
              };
            }
            updateIncludeToApplyDeletedAt(args);
            return await query(args);
          },
          updateMany: async ({ model, args, operation, query }) => {
            if (checkShouldAddDeletedAtForModel(model as any, args)) {
              args.where = {
                ...args.where,
                // @ts-expect-error - soft deleted at
                deletedAt: null,
              };
            }
            updateIncludeToApplyDeletedAt(args);
            return await query(args);
          },
          async findMany({ model, query, args, operation }) {
            if (checkShouldAddDeletedAtForModel(model as any, args)) {
              args.where = {
                ...args.where,
                // @ts-expect-error - soft deleted at
                deletedAt: null,
              };
            }
            updateIncludeToApplyDeletedAt(args);
            return await query(args);
          },
          async findFirst({ model, query, args, operation }) {
            if (checkShouldAddDeletedAtForModel(model as any, args)) {
              args.where = {
                ...args.where,
                // @ts-expect-error - soft deleted at
                deletedAt: null,
              };
            }
            updateIncludeToApplyDeletedAt(args);
            return await query(args);
          },
          async count({ model, query, args, operation }) {
            if (checkShouldAddDeletedAtForModel(model as any, args)) {
              args.where = {
                ...args.where,
                // @ts-expect-error - soft deleted at
                deletedAt: null,
              };
            }
            updateIncludeToApplyDeletedAt(args);
            return await query(args);
          },
          async findUnique({ model, query, args, operation }) {
            if (checkShouldAddDeletedAtForModel(model as any, args)) {
              args.where = {
                ...args.where,
                // @ts-expect-error - soft deleted at
                deletedAt: null,
              };
            }
            updateIncludeToApplyDeletedAt(args);
            return await query(args);
          },
          async findUniqueOrThrow({ model, query, args, operation }) {
            if (checkShouldAddDeletedAtForModel(model as any, args)) {
              args.where = {
                ...args.where,
                // @ts-expect-error - soft deleted at
                deletedAt: null,
              };
            }
            updateIncludeToApplyDeletedAt(args);
            return await query(args);
          },
          async findFirstOrThrow({ model, query, args, operation }) {
            if (checkShouldAddDeletedAtForModel(model as any, args)) {
              args.where = {
                ...args.where,
                // @ts-expect-error - soft deleted at
                deletedAt: null,
              };
            }
            updateIncludeToApplyDeletedAt(args);
            return await query(args);
          },
        },
      },
    }) as any;
  }

  async onModuleInit() {
    await this.prisma.$connect();
  }
}
