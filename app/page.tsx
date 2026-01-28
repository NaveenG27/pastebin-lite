"use client";

import { useState } from "react";

export default function Home() {
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState("");
  const [maxViews, setMaxViews] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResultUrl("");

    const body: any = { content };

    if (ttl.trim() !== "") body.ttl_seconds = Number(ttl);
    if (maxViews.trim() !== "") body.max_views = Number(maxViews);

    const res = await fetch("/api/pastes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      setResultUrl(data.url);
    } else {
      alert(data.error || "Error creating paste");
    }
  }

  return (
    <div style={{ padding: "30px", fontFamily: "sans-serif", maxWidth: "600px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px" }}>
        Create a New Paste
      </h1>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <textarea
          placeholder="Enter your text here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          style={{
            padding: "10px",
            minHeight: "150px",
            border: "1px solid #ccc",
            borderRadius: "6px",
            fontSize: "16px"
          }}
        />

        <input
          type="number"
          placeholder="TTL (seconds) — optional"
          value={ttl}
          onChange={(e) => setTtl(e.target.value)}
          style={{
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "6px",
            fontSize: "16px"
          }}
        />

        <input
          type="number"
          placeholder="Max views — optional"
          value={maxViews}
          onChange={(e) => setMaxViews(e.target.value)}
          style={{
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "6px",
            fontSize: "16px"
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "12px",
            fontSize: "16px",
            background: loading ? "#999" : "#1a73e8",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          {loading ? "Creating..." : "Create Paste"}
        </button>
      </form>

      {resultUrl && (
        <div style={{ marginTop: "20px", padding: "10px", background: "#f4f4f4", borderRadius: "6px" }}>
          <strong>Your Paste URL:</strong>
          <p>
            <a href={resultUrl} target="_blank" style={{ color: "#1a73e8" }}>
              {resultUrl}
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
