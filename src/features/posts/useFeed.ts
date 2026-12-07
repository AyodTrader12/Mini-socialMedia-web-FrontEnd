import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "../../lib/Api"
import type { PostsPage } from "../../types/Api"

export function useFeed() {
  return useInfiniteQuery({
    queryKey: ["feed"],
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<PostsPage>("/posts", {
        params: { limit: 10, cursor: pageParam },
      });
      return data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

