import { Prisma } from '@prisma/client';
import { getTenantId } from './tenant.context';

export const createTenantExtension = () =>
  Prisma.defineExtension((client) => {
    return client.$extends({
      name: 'tenant-extension',
      query: {
        $allModels: {
          async $allOperations({ model, operation, args, query }) {
            const tenantId = getTenantId();

            // Models that do not have a tenantId or are global
            const globalModels = ['Tenant', 'Device', 'Session'];
            
            if (!globalModels.includes(model) && tenantId) {
              if (
                operation === 'findUnique' ||
                operation === 'findUniqueOrThrow' ||
                operation === 'findFirst' ||
                operation === 'findFirstOrThrow' ||
                operation === 'findMany' ||
                operation === 'update' ||
                operation === 'updateMany' ||
                operation === 'delete' ||
                operation === 'deleteMany' ||
                operation === 'count'
              ) {
                args.where = { ...args.where, tenantId };
              }
              
              if (operation === 'create' || operation === 'createMany') {
                if (Array.isArray((args as any).data)) {
                  (args as any).data = (args as any).data.map((item: any) => ({
                    ...item,
                    tenantId,
                  }));
                } else {
                  (args as any).data = { ...(args as any).data, tenantId };
                }
              }
            }

            return query(args);
          },
        },
      },
    });
  });
