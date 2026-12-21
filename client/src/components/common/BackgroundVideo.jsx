/** Single global background backdrop, mounted once in the root layout. */
export function BackgroundVideo() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background-2"
    >
      <div
        className="h-full w-full opacity-40"
        style={{
          background:
            "radial-gradient(circle at 20% 20%, rgba(255,107,107,0.12), transparent 55%), radial-gradient(circle at 80% 80%, rgba(77,171,247,0.12), transparent 55%)",
        }}
      />
    </div>
  );
}
