import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "DirectForm — Backendless Forms for Static Websites";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#030303",
          backgroundImage:
            "radial-gradient(circle at 25% 50%, rgba(99, 102, 241, 0.15) 0%, transparent 50%), radial-gradient(circle at 75% 50%, rgba(168, 85, 247, 0.12) 0%, transparent 50%)",
        }}
      >
        {/* Top border accent */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "20%",
            right: "20%",
            height: "2px",
            background:
              "linear-gradient(to right, transparent, rgba(99, 102, 241, 0.5), transparent)",
          }}
        />

        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "40px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              backgroundColor: "white",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 30px rgba(255, 255, 255, 0.15)",
            }}
          >
            <span
              style={{
                color: "black",
                fontSize: "28px",
                fontWeight: 800,
                lineHeight: 1,
              }}
            >
              D
            </span>
          </div>
          <span
            style={{
              color: "#a1a1aa",
              fontSize: "20px",
              fontWeight: 500,
              letterSpacing: "0.05em",
            }}
          >
            DIRECTFORM
          </span>
        </div>

        {/* Main heading */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span
            style={{
              fontSize: "64px",
              fontWeight: 800,
              background:
                "linear-gradient(135deg, #818cf8 0%, #c084fc 50%, #818cf8 100%)",
              backgroundClip: "text",
              color: "transparent",
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
            }}
          >
            Backendless forms
          </span>
          <span
            style={{
              fontSize: "64px",
              fontWeight: 800,
              color: "white",
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              textShadow: "0 0 40px rgba(255, 255, 255, 0.1)",
            }}
          >
            for static websites.
          </span>
        </div>

        {/* Subtitle */}
        <p
          style={{
            fontSize: "22px",
            color: "#a1a1aa",
            marginTop: "28px",
            fontWeight: 300,
          }}
        >
          Add a working contact form to any website in under 5 minutes.
        </p>

        {/* Bottom badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginTop: "40px",
            padding: "8px 20px",
            borderRadius: "100px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            backgroundColor: "rgba(255, 255, 255, 0.03)",
          }}
        >
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: "#34d399",
              boxShadow: "0 0 12px rgba(52, 211, 153, 0.6)",
            }}
          />
          <span style={{ color: "#d4d4d8", fontSize: "14px", fontWeight: 400 }}>
            Free &amp; open · No backend required · Serverless
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
