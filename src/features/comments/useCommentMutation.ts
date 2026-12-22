import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { api } from "../../lib/Api";
import type { Comment, CommentsPage } from "../../types/Api";
import { patchPost } from "../posts/patchPost";

type CommentsCache = InfiniteData<CommentsPage, string | undefined>;

export function useAddComment(postId: string) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (text: string) => {
      const { data } = await api.post<{ comment: Comment; commentsCount: number }>(
        `/posts/${postId}/create-comments`,
        { text }
      );
      return data;
    },
    onSuccess: ({ comment, commentsCount }) => {
      // Newest first, so the new comment goes to the top of the first page
      qc.setQueryData<CommentsCache>(["comments", postId], (old) => {
        if (!old) return old;
        const [first, ...rest] = old.pages;
        return { ...old, pages: [{ ...first, comments: [comment, ...first.comments] }, ...rest] };
      });
      // The server's count, patched into the feed, the post page and the saved list
      patchPost(qc, postId, (p) => ({ ...p, commentsCount }));
    },
  });
}

export function useDeleteComment(postId: string) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (commentId: string) => {
      const { data } = await api.delete<{ commentsCount: number }>(`/comments/${commentId}/delete-comment`);
      return data;
    },
    onSuccess: ({ commentsCount }, commentId) => {
      qc.setQueryData<CommentsCache>(["comments", postId], (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            comments: page.comments.filter((c) => c.id !== commentId),
          })),
        };
      });
      patchPost(qc, postId, (p) => ({ ...p, commentsCount }));
    },
  });
}