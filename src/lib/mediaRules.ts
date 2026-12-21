export const RULES = {
  maxImages: 10,
  imageSize: 5 * 1024 * 1024,
  videoSize: 50 * 1024 * 1024,
  captionLength: 500,
  accept: "image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime",
};

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

export type Picked = { file: File; url: string; kind: "image" | "video" };

const mb = (bytes: number) => `${Math.round(bytes / 1024 / 1024)}MB`;

/** Decides which of the newly picked files can be added. Mirrors the server's rules. */
export function checkAdd(current: Picked[], incoming: File[]): { accepted: File[]; error: string | null } {
  const hasVideo = current.some((p) => p.kind === "video");
  const incomingVideos = incoming.filter((f) => VIDEO_TYPES.includes(f.type));

  for (const f of incoming) {
    const isImage = IMAGE_TYPES.includes(f.type);
    const isVideo = VIDEO_TYPES.includes(f.type);
    if (!isImage && !isVideo) {
      return { accepted: [], error: "Only JPG, PNG, WebP images and MP4, WebM, MOV videos are allowed" };
    }
    if (isImage && f.size > RULES.imageSize) {
      return { accepted: [], error: `Each image must be ${mb(RULES.imageSize)} or smaller` };
    }
    if (isVideo && f.size > RULES.videoSize) {
      return { accepted: [], error: `Videos must be ${mb(RULES.videoSize)} or smaller` };
    }
  }

  const mixError = `A post can have one video or up to ${RULES.maxImages} images, not both`;
  if (hasVideo) return { accepted: [], error: mixError };

  if (incomingVideos.length > 0) {
    if (incoming.length > 1 || current.length > 0) return { accepted: [], error: mixError };
    return { accepted: incoming, error: null };
  }

  const room = RULES.maxImages - current.length;
  if (incoming.length > room) {
    return {
      accepted: incoming.slice(0, Math.max(room, 0)),
      error: `You can attach at most ${RULES.maxImages} images`,
    };
  }
  return { accepted: incoming, error: null };
}