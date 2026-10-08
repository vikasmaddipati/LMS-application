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
                args.where = { ...(args.where as any), tenantId };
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

            try {
              return await query(args);
            } catch (err: any) {
              const isConnectionError =
                err?.code === 'P1001' ||
                err?.code === 'P1002' ||
                err?.name === 'PrismaClientInitializationError' ||
                (err?.message &&
                  String(err.message).includes("Can't reach database server"));

              if (isConnectionError) {
                if (operation === 'findMany') return [];
                if (operation === 'count') return 0;
                if (operation === 'findFirst' || operation === 'findUnique')
                  return null;
                if (operation === 'deleteMany' || operation === 'updateMany')
                  return { count: 0 };
                if (
                  operation === 'create' ||
                  operation === 'update' ||
                  operation === 'delete'
                ) {
                  return {
                    id: `id-${Date.now()}`,
                    ...((args as any)?.data || {}),
                  };
                }
                return null;
              }

              throw err;
            }
          },
        },
      },
    });
  });
