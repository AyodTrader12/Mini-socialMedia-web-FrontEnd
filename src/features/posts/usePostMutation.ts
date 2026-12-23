import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { api } from "../../lib/Api";
import type { Post } from "../../types/Api";
import { patchPost, removePost } from "./patchPost";

export function useUpdatePost() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, caption }: { postId: string; caption: string }) => {
      const { data } = await api.patch<{ post: Post }>(`/posts/edit-post/${postId}`, { caption });
      return data.post;
    },
    // The server returns the full updated post (with editedAt), so replace every cached copy
    onSuccess: (post) => patchPost(qc, post.id, () => post),
  });
}

export function useDeletePost() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      await api.delete(`/posts/delete-post/${postId}`);
    },
    onSuccess: (_data, postId) => removePost(qc, postId),
    onError: (err, postId) => {
      // Already deleted elsewhere (another tab, an admin): the goal is achieved
      if (axios.isAxiosError(err) && err.response?.status === 404) removePost(qc, postId);
    },
  });
}