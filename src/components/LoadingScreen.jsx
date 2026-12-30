import logo from "../assets/game-library-logo.png";

function LoadingScreen() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background text-primary"
      role="status"
      aria-live="polite"
    >
      {/* Logo with animated loading ring */}
      <div className="relative flex h-36 w-36 items-center justify-center">
        <div className="absolute h-full w-full animate-spin rounded-full border-2 border-transparent border-t-[var(--color-primary)]" />

        <img
          src={logo}
          alt="Game Library logo"
          className="h-24 w-24 object-contain"
        />
      </div>

      <div className="flex flex-col items-center gap-2">
        <h1 className="text-xl font-semibold tracking-wide">
          Loading your library
        </h1>

        <p className="text-sm text-muted">Getting everything ready...</p>
      </div>
    </div>
  );
}

export default LoadingScreen;