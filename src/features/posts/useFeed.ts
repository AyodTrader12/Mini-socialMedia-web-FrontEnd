import { useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";
import { api } from "../../lib/Api";
import type { PostsPage } from "../../types/Api";

export function useFeed() {
  return useInfiniteQuery<
    PostsPage,
    Error,
    InfiniteData<PostsPage, string | undefined>,
    ["feed"],
    string | undefined
  >({
    queryKey: ["feed"],
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<PostsPage>("/posts/get-feed", {
        params: { limit: 10, cursor: pageParam },
      });
      return data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

