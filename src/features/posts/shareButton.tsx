import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { sharePost } from "../../lib/share";

export function ShareButton({ postId, caption }: { postId: string; caption: string }) {
  const [label, setLabel] = useState<string | null>(null);

  const onClick = async () => {
    const result = await sharePost(postId, caption);
    if (result === "copied") setLabel("Link copied");
    else if (result === "failed") setLabel("Couldn't copy");
    else return;
    setTimeout(() => setLabel(null), 2000);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Share post"
      className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      {label === "Link copied" ? <Check size={16} /> : <Share2 size={16} />}
      {label && <span>{label}</span>}
    </button>
  );
}