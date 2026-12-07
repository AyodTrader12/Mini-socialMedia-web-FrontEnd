import type { PostMedia } from "../../types/Api";

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

function ratioOf(m: PostMedia) {
  return m.width && m.height ? clamp(m.width / m.height, 0.8, 1.91) : 4 / 3;
}

export function MediaGrid({ media, expanded = false }: { media: PostMedia[]; expanded?: boolean }) {
  if (media.length === 0) return null;

  // A post has either one video or only images
  if (media[0].type === "video") {
    return (
      <video
        src={media[0].url}
        controls
        preload="metadata"
        playsInline
        className="max-h-[560px] w-full rounded-xl bg-black"
      />
    );
  }

  // One image, or the post page where everything is shown at full size
  if (media.length === 1 || expanded) {
    return (
      <div className="space-y-2">
        {media.map((m) => (
          <img
            key={m.url}
            src={m.url}
            alt=""
            loading="lazy"
            style={{ aspectRatio: ratioOf(m) }}
            className="w-full rounded-xl bg-muted object-cover"
          />
        ))}
      </div>
    );
  }

  // 2+ images in the feed: a grid of up to 4 tiles, with "+N" on the last one
  const tiles = media.slice(0, 4);
  const extra = media.length - tiles.length;

  return (
    <div className="grid grid-cols-2 gap-1 overflow-hidden rounded-xl">
      {tiles.map((m, i) => (
        <div
          key={m.url}
          className={`relative bg-muted ${
            tiles.length === 3 && i === 0 ? "col-span-2 aspect-video" : "aspect-square"
          }`}
        >
          <img src={m.url} alt="" loading="lazy" className="h-full w-full object-cover" />
          {extra > 0 && i === 3 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-xl font-semibold text-white">
              +{extra}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}