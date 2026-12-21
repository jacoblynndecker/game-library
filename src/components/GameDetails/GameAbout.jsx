import { ChevronDown } from "lucide-react";

function GameAbout({
  game,
  aboutText,
  aboutExpanded,
  setAboutExpanded,
  canExpandAbout,
  darkMode,
  theme,
}) {
  return (
    <section
      className={`border-b px-6 py-16 backdrop-blur-none md:px-12 lg:px-20 lg:py-20 ${theme.sectionBorder}`}
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
        {/* Game description */}
        <div>
          <p
            className={`mb-4 text-xs font-bold uppercase tracking-[0.25em] ${theme.label}`}
          >
            About
          </p>

          <h2
            className={`mb-7 text-3xl font-black sm:text-4xl ${theme.heading}`}
          >
            {game.title}
          </h2>

          {aboutText ? (
            <div className="max-w-3xl">
              <p
                className={`whitespace-pre-line text-base leading-8 ${
                  theme.body
                } ${!aboutExpanded && canExpandAbout ? "line-clamp-5" : ""}`}
              >
                {aboutText}
              </p>

              {canExpandAbout && (
                <button
                  type="button"
                  onClick={() => setAboutExpanded((prev) => !prev)}
                  aria-expanded={aboutExpanded}
                  className={`mt-5 flex w-full items-center gap-2 border-t pt-4 text-sm font-semibold transition-colors ${
                    darkMode
                      ? "border-white/10 text-gray-300 hover:text-violet-400"
                      : "border-white/20 text-gray-200 hover:text-violet-300"
                  }`}
                >
                  <span>{aboutExpanded ? "Read less" : "Read more"}</span>

                  <ChevronDown
                    size={18}
                    className={`transition-transform duration-300 ${
                      aboutExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>
              )}
            </div>
          ) : (
            <p className={`text-sm ${theme.muted}`}>
              No additional information is available for this game.
            </p>
          )}
        </div>

        {/* Game characteristics */}
        <div className="space-y-9">
          {game.gameModes?.length > 0 && (
            <div>
              <h3
                className={`mb-4 text-xs font-bold uppercase tracking-widest ${theme.subtle}`}
              >
                Game modes
              </h3>

              <div className="flex flex-wrap gap-2">
                {game.gameModes.map((mode) => (
                  <span
                    key={mode}
                    className={`rounded-full border px-4 py-2 text-sm font-medium ${theme.modeChip}`}
                  >
                    {mode}
                  </span>
                ))}
              </div>
            </div>
          )}

          {game.themes?.length > 0 && (
            <div>
              <h3
                className={`mb-4 text-xs font-bold uppercase tracking-widest ${theme.subtle}`}
              >
                Themes
              </h3>

              <div className="flex flex-wrap gap-2">
                {game.themes.map((themeName) => (
                  <span
                    key={themeName}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${theme.chip}`}
                  >
                    {themeName}
                  </span>
                ))}
              </div>
            </div>
          )}

          {game.perspectives?.length > 0 && (
            <div>
              <h3
                className={`mb-4 text-xs font-bold uppercase tracking-widest ${theme.subtle}`}
              >
                Perspectives
              </h3>

              <div className="flex flex-wrap gap-2">
                {game.perspectives.map((perspective) => (
                  <span
                    key={perspective}
                    className={`rounded-full border px-4 py-2 text-sm font-medium ${theme.chip}`}
                  >
                    {perspective}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default GameAbout;
