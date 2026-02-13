import { ImageResponse } from "next/og";
import {
  getDatabase,
  decodeId,
  findWeddingById,
  findRsvpFormConfigByWeddingId,
} from "@junea/database";

export const runtime = "nodejs";

type RouteParams = {
  params: Promise<{ locale: string; weddingToken: string }>;
};

export async function GET(_request: Request, { params }: RouteParams) {
  const { weddingToken } = await params;
  const weddingId = decodeId(weddingToken);

  if (weddingId === null) {
    return new Response("Not found", { status: 404 });
  }

  const db = getDatabase();
  const [wedding, rsvpConfig] = await Promise.all([
    findWeddingById(db, weddingId),
    findRsvpFormConfigByWeddingId(db, weddingId),
  ]);

  if (!wedding || !rsvpConfig) {
    return new Response("Not found", { status: 404 });
  }

  const title = rsvpConfig.title || wedding.name;
  const subtitle = rsvpConfig.subtitle || "";
  const bgColor = rsvpConfig.backgroundColor || "#F6F2E9";
  const textColor = rsvpConfig.textColor || "#2A2825";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: bgColor,
          padding: "60px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "40px",
          }}
        >
          <div
            style={{
              fontSize: "24px",
              fontWeight: 700,
              color: textColor,
              letterSpacing: "0.1em",
            }}
          >
            JUNEA
          </div>
        </div>

        <div
          style={{
            fontSize: "48px",
            fontWeight: 700,
            color: textColor,
            textAlign: "center",
            lineHeight: 1.2,
            marginBottom: "16px",
            maxWidth: "900px",
          }}
        >
          {title}
        </div>

        {subtitle && (
          <div
            style={{
              fontSize: "20px",
              color: textColor,
              textAlign: "center",
              opacity: 0.7,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              maxWidth: "800px",
            }}
          >
            {subtitle}
          </div>
        )}

        <div
          style={{
            position: "absolute",
            bottom: "30px",
            fontSize: "14px",
            color: textColor,
            opacity: 0.4,
          }}
        >
          junea.app
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
