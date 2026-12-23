import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";
export const alt = "Ethiopia Radios — Listen to Ethiopian radio stations live";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, #0d1117 0%, #111927 55%, #16101b 100%)",
          padding: 64,
          color: "#f4f7fb",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            width: "100%",
            height: 8,
            borderRadius: 999,
            background:
              "linear-gradient(90deg, #078930 0%, #FCDD09 50%, #DA121A 100%)",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 48,
          }}
        >
          <div
            style={{
              width: 210,
              height: 210,
              borderRadius: 52,
              background:
                "linear-gradient(135deg, #078930 0%, #FCDD09 50%, #DA121A 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 148,
                height: 132,
                borderRadius: 24,
                background:
                  "linear-gradient(180deg, #17223A 0%, #090D18 100%)",
                border: "6px solid rgba(255, 255, 255, 0.9)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 78,
                  height: 78,
                  borderRadius: 999,
                  backgroundColor: "#EAF0F5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 999,
                    backgroundColor: "#FCDD09",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 999,
                      backgroundColor: "#17223A",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: 999,
                        backgroundColor: "#DA121A",
                        display: "flex",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 18,
            }}
          >
            <div
              style={{
                fontSize: 76,
                fontWeight: 800,
                letterSpacing: "-0.03em",
                lineHeight: 1.05,
                background:
                  "linear-gradient(90deg, #1db954 0%, #FCDD09 50%, #ef4444 100%)",
                backgroundClip: "text",
                color: "transparent",
                display: "flex",
              }}
            >
              Ethiopia Radios
            </div>
            <div
              style={{
                fontSize: 32,
                color: "rgba(244, 247, 251, 0.78)",
                lineHeight: 1.35,
                display: "flex",
              }}
            >
              Listen to Ethiopian radio stations live
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            color: "rgba(244, 247, 251, 0.55)",
          }}
        >
          <div style={{ display: "flex" }}>
            Sheger 102.1 • Ethio FM 107.8 • Bisrat FM • Ahadu Radio • EBC
          </div>
          <div style={{ display: "flex", color: "#FCDD09" }}>LIVE STREAM</div>
        </div>
      </div>
    ),
    size,
  );
}
