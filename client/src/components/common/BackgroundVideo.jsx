import { useLocation } from "@tanstack/react-router";

const VIDEO_EXCLUDED_ROUTES = [
  "/hastivo/video-studio",
  "/hastivo/text-to-sign",
  "/hastivo/sign-to-text",
  "/hastivo/conversation",
];

/** Single global background backdrop, mounted once in the root layout. */
export function BackgroundVideo() {
  const pathname = useLocation({ select: (l) => l.pathname });
  const hideVideo = VIDEO_EXCLUDED_ROUTES.some((route) => pathname.startsWith(route));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-dvh w-screen overflow-hidden bg-background-2"
    >
      {!hideVideo && (
        <video
          autoPlay
          muted
          loop
          playsInline
          className="h-full w-full object-cover object-center opacity-35"
        >
          <source
            src="https://res.cloudinary.com/b4qngi2o/video/upload/v1793781030/bg.mp4"
            type="video/mp4"
          />
        </video>
      )}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(circle at 20% 20%, rgba(255,107,107,0.12), transparent 55%), radial-gradient(circle at 80% 80%, rgba(77,171,247,0.12), transparent 55%)",
        }}
      />
    </div>
  );
}
