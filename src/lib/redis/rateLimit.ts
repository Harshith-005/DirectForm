import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export async function rateLimit(ip: string, formId: string): Promise<boolean> {
  const key = `ratelimit:${formId}:${ip}`;
  
  const count = await redis.incr(key);
  
  // Set expiry on first request
  if (count === 1) {
    await redis.expire(key, 3600); // 1 hour window
  }

  // Max 5 submissions per IP per form per hour
  return count <= 5;
}