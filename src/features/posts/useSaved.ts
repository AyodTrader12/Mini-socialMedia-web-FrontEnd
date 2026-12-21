import { useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";
import { api } from "../../lib/Api";
import type { PostsPage } from "../../types/Api";

export function useSaved() {
  return useInfiniteQuery<
    PostsPage,
    Error,
    InfiniteData<PostsPage, string | undefined>,
    ["saved"],
    string | undefined
  >({
    queryKey: ["saved"],
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<PostsPage>("/posts/saved", {
        params: { limit: 10, cursor: pageParam },
      });
      return data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}