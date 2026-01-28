import { redis } from "@/lib/redis";
import { Paste } from "@/types/paste";
import DOMPurify from "isomorphic-dompurify";


export const revalidate = 0;
export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  
  const { id } = await params;

  
  const paste = (await redis.get(`paste:${id}`)) as Paste | null;

  if (!paste) {
    return <h1 style={{ padding: 20, color: "white" }}>404 – Paste Not Found</h1>;
  }

  const now = Date.now();

  
  const expiresAt =
    paste.ttl_seconds === null
      ? null
      : paste.created_at + paste.ttl_seconds * 1000;

  if (expiresAt && now >= expiresAt) {
    return <h1 style={{ padding: 20, color: "white" }}>404 – Paste Expired</h1>;
  }

  
  if (paste.max_views !== null && paste.views_used >= paste.max_views) {
    return (
      <h1 style={{ padding: 20, color: "white" }}>
        404 – View Limit Exceeded
      </h1>
    );
  }

  
  const safe = DOMPurify.sanitize(paste.content);

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "sans-serif",
        backgroundColor: "black",
        height: "100vh",
      }}
    >
      <h2 style={{ marginBottom: "15px", color: "white" }}>Paste Content</h2>

      <pre
        style={{
          background: "#ffffff",
          padding: "15px",
          borderRadius: "6px",
          whiteSpace: "pre-wrap",
          fontSize: "16px",
          color: "black",
        }}
        dangerouslySetInnerHTML={{ __html: safe }}
      />
    </div>
  );
}
