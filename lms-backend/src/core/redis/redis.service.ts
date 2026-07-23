import { Injectable } from '@nestjs/common';

@Injectable()
export class RedisService {
  private cache = new Map<string, any>();
  // Dummy client object to prevent "this.redis.client.incr is not a function" errors
  // for code that directly accesses the underlying client instance.
  public client = this;

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    this.cache.set(key, {
      value,
      expiresAt: ttlSeconds ? Date.now() + (ttlSeconds * 1000) : null
    });
  }

  async get(key: string): Promise<string | null> {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.value;
  }

  async del(key: string): Promise<void> {
    this.cache.delete(key);
  }

  async incr(key: string): Promise<number> {
    let current = parseInt(await this.get(key) || '0', 10);
    if (isNaN(current)) current = 0;
    current += 1;
    await this.set(key, current.toString());
    return current;
  }

  async hset(key: string, field: string, value: string): Promise<void> {
    let hash = this.cache.get(key)?.value;
    if (!hash || typeof hash !== 'object') {
      hash = {};
    }
    hash[field] = value;
    this.cache.set(key, { value: hash, expiresAt: null });
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    const entry = this.cache.get(key);
    if (!entry || typeof entry.value !== 'object') return {};
    return entry.value;
  }

  async expire(key: string, ttlSeconds: number): Promise<void> {
    const entry = this.cache.get(key);
    if (entry) {
      entry.expiresAt = Date.now() + (ttlSeconds * 1000);
    }
  }
}
