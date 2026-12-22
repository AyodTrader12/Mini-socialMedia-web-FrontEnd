import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/Api";
import { patchPost } from "./patchPost";

export function useToggleBookmark() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, bookmark }: { postId: string; bookmark: boolean }) => {
      if (bookmark) await api.post(`/posts/${postId}/add-bookmark`);
      else await api.delete(`/posts/${postId}/delete-bookmark`);
    },

    onMutate: ({ postId, bookmark }) => {
      patchPost(qc, postId, (p) => ({ ...p, bookmarkedByMe: bookmark }));
    },

    onError: (_err, { postId, bookmark }) => {
      patchPost(qc, postId, (p) => ({ ...p, bookmarkedByMe: !bookmark }));
    },

    onSuccess: () => {
      // Mark the saved list stale so it refreshes next visit, without yanking
      // a post out from under you if you're looking at it right now
      qc.invalidateQueries({ queryKey: ["saved"], refetchType: "none" });
    },
  });
}