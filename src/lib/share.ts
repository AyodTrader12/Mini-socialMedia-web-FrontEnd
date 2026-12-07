export type ShareResult = "shared" | "copied" | "cancelled" | "failed";

export async function sharePost(postId: string, caption: string): Promise<ShareResult> {
  // The /share/ URL (not the React URL) is what gives link previews in WhatsApp and others
  const url = `${import.meta.env.VITE_API_URL}/share/posts/${postId}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: "Mini Social", text: caption.slice(0, 100), url });
      return "shared";
    } catch {
      return "cancelled"; // the user closed the share sheet
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "failed"; // clipboard needs HTTPS or localhost
  }
}