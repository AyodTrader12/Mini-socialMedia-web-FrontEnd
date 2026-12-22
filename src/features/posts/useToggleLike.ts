import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/Api";
import { patchPost } from "./patchPost";

type LikeResult = { liked: boolean; likesCount: number };

export function useToggleLike() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, like }: { postId: string; like: boolean }) => {
      const res = like
        ? await api.post<LikeResult>(`/like/${postId}/like-post`)
        : await api.delete<LikeResult>(`/like/${postId}/delete-like`);
      return res.data;
    },

    // Instant: assume it will work
    onMutate: ({ postId, like }) => {
      patchPost(qc, postId, (p) => ({
        ...p,
        likedByMe: like,
        likesCount: Math.max(0, p.likesCount + (like ? 1 : -1)),
      }));
    },

    // It failed: undo exactly what we did
    onError: (_err, { postId, like }) => {
      patchPost(qc, postId, (p) => ({
        ...p,
        likedByMe: !like,
        likesCount: Math.max(0, p.likesCount + (like ? -1 : 1)),
      }));
    },

    // It worked: trust the server's number over our guess
    onSuccess: (data, { postId }) => {
      patchPost(qc, postId, (p) => ({ ...p, likedByMe: data.liked, likesCount: data.likesCount }));
    },
  });
}