import { Building2, CalendarDays } from "lucide-react";

function GameInfo({ game, formattedReleaseDate }) {
  const hasInformation =
    game.developers?.length > 0 ||
    game.publishers?.length > 0 ||
    formattedReleaseDate;

  if (!hasInformation) return null;

  return (
    <section className="border-t border-default backdrop-blur-sm">
      <div className="grid grid-cols-1 gap-8 px-6 py-8 sm:grid-cols-2 lg:grid-cols-3 md:px-12 lg:px-20">
        {game.developers?.length > 0 && (
          <div className="flex flex-col items-start text-left lg:col-start-1">
            <div className="mb-3 flex items-center gap-2">
              <Building2 size={18} className="text-brand" />
              <p className="text-xs font-bold uppercase tracking-widest text-muted">
                Developer
              </p>
            </div>

            <p className="font-semibold text-primary">
              {game.developers.join(", ")}
            </p>
          </div>
        )}

        {game.publishers?.length > 0 && (
          <div className="flex flex-col items-center text-center lg:col-start-2">
            <div className="mb-3 flex items-center gap-2">
              <Building2 size={18} className="text-brand" />
              <p className="text-xs font-bold uppercase tracking-widest text-muted">
                Publisher
              </p>
            </div>

            <p className="font-semibold text-primary">
              {game.publishers.join(", ")}
            </p>
          </div>
        )}

        {formattedReleaseDate && (
          <div className="ml-auto flex w-fit flex-col items-center text-center lg:col-start-3">
            <div className="mb-3 flex items-center gap-2">
              <CalendarDays size={18} className="text-brand" />
              <p className="text-xs font-bold uppercase tracking-widest text-muted">
                Release date
              </p>
            </div>

            <p className="font-semibold text-primary">{formattedReleaseDate}</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default GameInfo;
