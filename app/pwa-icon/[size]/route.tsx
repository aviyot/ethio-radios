import { ImageResponse } from "next/og";

export const dynamic = "force-static";

const ALLOWED_SIZES = ["180", "192", "512"] as const;

export function generateStaticParams() {
  return ALLOWED_SIZES.map((size) => ({ size }));
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ size: string }> },
) {
  const { size: rawSize } = await context.params;
  const dimension = Number(rawSize);
  const s =
    ALLOWED_SIZES.includes(rawSize as (typeof ALLOWED_SIZES)[number]) &&
    Number.isFinite(dimension)
      ? dimension
      : 192;

  const isApple = s === 180;
  const scale = s / 512;
  const px = (value: number) => Math.max(1, Math.round(value * scale));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: isApple
            ? "linear-gradient(135deg, #078930 0%, #FCDD09 50%, #DA121A 100%)"
            : "transparent",
        }}
      >
        <div
          style={{
            width: isApple ? "100%" : px(464),
            height: isApple ? "100%" : px(464),
            borderRadius: isApple ? 0 : px(112),
            background:
              "linear-gradient(135deg, #078930 0%, #FCDD09 50%, #DA121A 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: px(320),
              height: px(280),
              borderRadius: px(52),
              background: "linear-gradient(180deg, #17223A 0%, #090D18 100%)",
              border: `${px(12)}px solid rgba(255, 255, 255, 0.9)`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              boxShadow: `0 ${px(16)}px ${px(36)}px rgba(0, 0, 0, 0.45)`,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: px(22),
                left: px(28),
                width: px(22),
                height: px(22),
                borderRadius: 999,
                backgroundColor: "#078930",
                display: "flex",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: px(22),
                right: px(28),
                width: px(22),
                height: px(22),
                borderRadius: 999,
                backgroundColor: "#DA121A",
                display: "flex",
              }}
            />
            <div
              style={{
                width: px(164),
                height: px(164),
                borderRadius: 999,
                backgroundColor: "#EAF0F5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginTop: px(12),
              }}
            >
              <div
                style={{
                  width: px(112),
                  height: px(112),
                  borderRadius: 999,
                  backgroundColor: "#FCDD09",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    width: px(58),
                    height: px(58),
                    borderRadius: 999,
                    backgroundColor: "#17223A",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      width: px(20),
                      height: px(20),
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
      </div>
    ),
    {
      width: s,
      height: s,
    },
  );
}
