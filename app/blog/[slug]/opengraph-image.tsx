import { ImageResponse } from "next/og";
import { posts, formatPostDate } from "@/app/lib/posts";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const gridSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><pattern id="g" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M 48 0 L 0 0 0 48" fill="none" stroke="#0a0a0a" stroke-opacity="0.06" stroke-width="1"/></pattern></defs><rect width="1200" height="630" fill="url(#g)"/></svg>`;
const gridDataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(gridSvg)}`;

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export default async function BlogOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug) ?? posts[0];
  const loc = post.content.en;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 76px",
          background: "#fafaf9",
          color: "#0a0a0a",
          fontFamily: "system-ui, -apple-system, sans-serif",
          position: "relative",
        }}
      >
        {/* Subtle drafting grid */}
        <img
          src={gridDataUrl}
          alt=""
          width={1200}
          height={630}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
          }}
        />

        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "8px 18px",
                borderRadius: "999px",
                background: "#0a0a0a",
                color: "#fafaf9",
                fontSize: "16px",
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              {post.category}
            </div>
            <span
              style={{
                fontSize: "18px",
                color: "#737373",
              }}
            >
              {formatPostDate(post.date, "en")} · {loc.readTime}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 16px",
              borderRadius: "999px",
              border: "1px solid #d4d4d4",
              background: "#ffffff",
              fontSize: "15px",
              color: "#525252",
            }}
          >
            EN / MM · Diagram Included
          </div>
        </div>

        {/* Center Title & Excerpt */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "22px",
            maxWidth: "1000px",
            position: "relative",
          }}
        >
          <div
            style={{
              fontSize: "52px",
              fontWeight: 600,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              color: "#0a0a0a",
            }}
          >
            {loc.title}
          </div>
          <div
            style={{
              fontSize: "23px",
              lineHeight: 1.45,
              color: "#525252",
              maxWidth: "900px",
            }}
          >
            {loc.excerpt}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: "26px",
            borderTop: "1px solid #e5e5e5",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "#0a0a0a",
                color: "#fafaf9",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "20px",
                fontWeight: 700,
              }}
            >
              N.
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "20px",
                  fontWeight: 600,
                  color: "#0a0a0a",
                }}
              >
                Naing Aung Zaw
              </span>
              <span style={{ fontSize: "15px", color: "#737373" }}>
                naingaungzaw.com/blog
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            {post.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                style={{
                  padding: "7px 14px",
                  borderRadius: "999px",
                  border: "1px solid #e5e5e5",
                  background: "#ffffff",
                  fontSize: "15px",
                  color: "#525252",
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
