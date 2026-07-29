import { Injectable } from '@nestjs/common';

@Injectable()
export class RedisService {
  private cache = new Map<string, any>();
  private sets = new Map<string, Set<string>>();
  private hashes = new Map<string, Map<string, string>>();

  public client = this;

  getClient() {
    return this;
  }

  async hset(key: string, field: string, value: string): Promise<void> {
    if (!this.hashes.has(key)) this.hashes.set(key, new Map());
    this.hashes.get(key)!.set(field, value);
  }

  async hget(key: string, field: string): Promise<string | null> {
    return this.hashes.get(key)?.get(field) || null;
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    const map = this.hashes.get(key);
    if (!map) return {};
    const obj: Record<string, string> = {};
    map.forEach((val, k) => {
      obj[k] = val;
    });
    return obj;
  }

  async sadd(key: string, member: string): Promise<void> {
    if (!this.sets.has(key)) this.sets.set(key, new Set());
    this.sets.get(key)!.add(member);
  }

  async srem(key: string, member: string): Promise<void> {
    this.sets.get(key)?.delete(member);
  }

  async smembers(key: string): Promise<string[]> {
    return Array.from(this.sets.get(key) || []);
  }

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
    this.hashes.delete(key);
    this.sets.delete(key);
  }

  async incr(key: string): Promise<number> {
    let current = parseInt(await this.get(key) || '0', 10);
    if (isNaN(current)) current = 0;
    current += 1;
    await this.set(key, current.toString());
    return current;
  }

  async expire(key: string, seconds: number): Promise<number> {
    const entry = this.cache.get(key);
    if (entry) {
      entry.expiresAt = Date.now() + (seconds * 1000);
      return 1;
    }
    return 0;
  }
}
