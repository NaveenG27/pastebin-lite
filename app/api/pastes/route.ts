import { redis } from "@/lib/redis";
import { nanoid } from "nanoid";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { content, ttl_seconds, max_views } = body;

   
    if (!content || typeof content !== "string" || content.trim().length === 0) {
      return Response.json(
        { error: "content is required and must be a non-empty string" },
        { status: 400 }
      );
    }

    if (ttl_seconds !== undefined) {
      if (!Number.isInteger(ttl_seconds) || ttl_seconds < 1) {
        return Response.json(
          { error: "ttl_seconds must be an integer ≥ 1" },
          { status: 400 }
        );
      }
    }

    if (max_views !== undefined) {
      if (!Number.isInteger(max_views) || max_views < 1) {
        return Response.json(
          { error: "max_views must be an integer ≥ 1" },
          { status: 400 }
        );
      }
    }

    const id = nanoid();

    
    const paste = {
      content,
      created_at: Date.now(),
      ttl_seconds: ttl_seconds ?? null,
      max_views: max_views ?? null,
      views_used: 0,
    };

    
    await redis.set(`paste:${id}`, paste);

    
    let baseUrl = "";

   
    if (process.env.VERCEL_URL) {
      baseUrl = `https://${process.env.VERCEL_URL}`;
    }
    
    else if (process.env.NEXT_PUBLIC_BASE_URL) {
      baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
    }
    
    else {
      baseUrl = "http://localhost:3000";
    }

    const url = `${baseUrl}/p/${id}`;

    return Response.json({ id, url }, { status: 201 });
  } catch (e) {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
