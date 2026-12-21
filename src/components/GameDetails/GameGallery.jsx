import {
  Play,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

function GameGallery({
  mediaItems,
  activeMediaIndex,
  setActiveMediaIndex,
  gameTitle,
  borderClass,
  labelClass,
}) {
  const activeMedia = mediaItems[activeMediaIndex];

  const previousMedia =
    mediaItems.length > 1
      ? mediaItems[
          activeMediaIndex === 0 ? mediaItems.length - 1 : activeMediaIndex - 1
        ]
      : null;

  const nextMedia =
    mediaItems.length > 1
      ? mediaItems[
          activeMediaIndex === mediaItems.length - 1 ? 0 : activeMediaIndex + 1
        ]
      : null;

  function goToPreviousMedia() {
    setActiveMediaIndex((current) =>
      current === 0 ? mediaItems.length - 1 : current - 1,
    );
  }

  function goToNextMedia() {
    setActiveMediaIndex((current) =>
      current === mediaItems.length - 1 ? 0 : current + 1,
    );
  }

  function renderThumbnail(item) {
    if (!item) return null;

    return (
      <>
        <img
          src={
            item.type === "image"
              ? item.url
              : `https://img.youtube.com/vi/${item.id}/mqdefault.jpg`
          }
          alt=""
          className="h-full w-full object-cover"
        />

        {item.type === "video" && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white">
            <Play size={22} fill="currentColor" />
          </span>
        )}
      </>
    );
  }

  if (!mediaItems.length) return null;

  return (
    <section
      id="game-artwork"
      className="px-6 py-16 md:px-12 lg:px-20 lg:py-24"
    >
      <div className="mb-12 text-center">
        <p
          className={`mb-3 text-xs font-bold uppercase tracking-[0.25em] ${labelClass}`}
        >
          GALLERY
        </p>

        <h2 className="text-3xl font-black text-white sm:text-4xl">Media</h2>
      </div>

      <div className="mx-auto grid max-w-[1500px] grid-cols-1 items-center gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,4fr)_minmax(0,1fr)] lg:gap-6">
        {mediaItems.length > 1 && (
          <button
            type="button"
            onClick={goToPreviousMedia}
            aria-label="View previous gallery item"
            className="group relative hidden aspect-video w-full overflow-hidden rounded-xl border border-white/15 bg-black/50 opacity-65 transition duration-300 hover:scale-105 hover:opacity-100 lg:block"
          >
            {renderThumbnail(previousMedia)}

            <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/5">
              <span className="flex size-11 items-center justify-center rounded-full border border-white/30 bg-black/60 text-white backdrop-blur-md">
                <ChevronLeft size={25} />
              </span>
            </span>
          </button>
        )}

        <div
          className={`relative col-span-1 mx-auto aspect-video w-full overflow-hidden rounded-2xl border bg-black shadow-2xl ${borderClass}`}
        >
          {activeMedia?.type === "image" && (
            <img
              src={activeMedia.url}
              alt={`${gameTitle} gallery image`}
              className="h-full w-full object-contain"
            />
          )}

          {activeMedia?.type === "video" && (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${activeMedia.id}`}
              title={`${gameTitle} video`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          )}

          {mediaItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setActiveMediaIndex(0)}
                aria-label="Go to first gallery item"
                title="Go to first item"
                disabled={activeMediaIndex === 0}
                className="absolute left-4 top-4 flex size-10 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-md transition hover:scale-110 hover:bg-black/85 disabled:pointer-events-none disabled:opacity-30"
              >
                <ChevronsLeft size={23} />
              </button>

              <button
                type="button"
                onClick={() => setActiveMediaIndex(mediaItems.length - 1)}
                aria-label="Go to last gallery item"
                title="Go to last item"
                disabled={activeMediaIndex === mediaItems.length - 1}
                className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-md transition hover:scale-110 hover:bg-black/85 disabled:pointer-events-none disabled:opacity-30"
              >
                <ChevronsRight size={23} />
              </button>
            </>
          )}

          <div className="absolute bottom-4 right-4 rounded-full bg-black/65 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
            {activeMediaIndex + 1} / {mediaItems.length}
          </div>
        </div>

        {mediaItems.length > 1 && (
          <button
            type="button"
            onClick={goToNextMedia}
            aria-label="View next gallery item"
            className="group relative hidden aspect-video w-full overflow-hidden rounded-xl border border-white/15 bg-black/50 opacity-65 transition duration-300 hover:scale-105 hover:opacity-100 lg:block"
          >
            {renderThumbnail(nextMedia)}

            <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/5">
              <span className="flex size-11 items-center justify-center rounded-full border border-white/30 bg-black/60 text-white backdrop-blur-md">
                <ChevronRight size={25} />
              </span>
            </span>
          </button>
        )}
      </div>

      {mediaItems.length > 1 && (
        <div className="mt-5 flex gap-3 overflow-x-auto pb-3 lg:hidden">
          {mediaItems.map((item, index) => (
            <button
              key={item.type === "image" ? item.url : `video-${item.id}`}
              type="button"
              onClick={() => setActiveMediaIndex(index)}
              aria-label={
                item.type === "video"
                  ? "View video"
                  : `View screenshot ${index + 1}`
              }
              aria-pressed={activeMediaIndex === index}
              className={`relative h-20 w-32 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                activeMediaIndex === index
                  ? "border-violet-500 opacity-100"
                  : "border-transparent opacity-60"
              }`}
            >
              {renderThumbnail(item)}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export default GameGallery;
