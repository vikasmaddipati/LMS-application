import { AsyncLocalStorage } from 'async_hooks';

export interface TenantContext {
  tenantId: string;
}

export const tenantContext = new AsyncLocalStorage<TenantContext>();

export function getTenantId(): string | undefined {
  const store = tenantContext.getStore();
  return store?.tenantId;
}
