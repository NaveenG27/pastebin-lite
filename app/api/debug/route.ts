import { redis } from "@/lib/redis";

export async function GET() {
  const keys = await redis.keys("paste:*");
  return Response.json({ keys });
}
