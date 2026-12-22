import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "../lib/Api";
import type { CommentsPage } from "../types/Api";

export function useComments(postId: string) {
  return useInfiniteQuery({
    queryKey: ["comments", postId],
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<CommentsPage>(`/posts/${postId}/get-comments`, {
        params: { limit: 10, cursor: pageParam },
      });
      return data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}