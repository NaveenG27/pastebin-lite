import { redis } from "@/lib/redis";
import { Paste } from "@/types/paste";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  
  const { id } = await context.params;

  
  const paste = (await redis.get(`paste:${id}`)) as Paste | null;

  if (!paste) {
    return Response.json({ error: "Not Found" }, { status: 404 });
  }

  
  const testMode = process.env.TEST_MODE === "1";
  const testHeader = req.headers.get("x-test-now-ms");
  const now = testMode && testHeader ? Number(testHeader) : Date.now();

  const { created_at, ttl_seconds, max_views, views_used } = paste;

  
  if (ttl_seconds !== null) {
    const expiresAt = created_at + ttl_seconds * 1000;
    if (now >= expiresAt) {
      await redis.del(`paste:${id}`);
      return Response.json({ error: "Not Found" }, { status: 404 });
    }
  }

  
  if (max_views !== null && views_used >= max_views) {
    await redis.del(`paste:${id}`);
    return Response.json({ error: "Not Found" }, { status: 404 });
  }

  const updatedViews = views_used + 1;
  paste.views_used = updatedViews;
  await redis.set(`paste:${id}`, paste);

  return Response.json(
    {
      content: paste.content,
      remaining_views:
        max_views === null ? null : Math.max(max_views - updatedViews, 0),
      expires_at:
        ttl_seconds === null
          ? null
          : new Date(created_at + ttl_seconds * 1000).toISOString(),
    },
    { status: 200 }
  );
}
