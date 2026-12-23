import { useInfiniteQuery, useQuery, type InfiniteData } from "@tanstack/react-query";
import { api } from "../lib/Api";
import type { PostsPage, PublicProfile } from "../types/Api";

export function useProfile(username: string) {
  const name = username.toLowerCase(); // the server stores usernames in lowercase

  return useQuery({
    queryKey: ["profile", name],
    queryFn: async () => (await api.get<{ user: PublicProfile }>(`/users/getOneUser/${name}`)).data.user,
  });
}

export function useUserPosts(username: string, enabled: boolean) {
  const name = username.toLowerCase();

  return useInfiniteQuery<
    PostsPage,
    Error,
    InfiniteData<PostsPage, string | undefined>,
    ["userPosts", string],
    string | undefined
  >({
    // Starts with "userPosts" so patchPost and removePost already keep it in sync
    queryKey: ["userPosts", name],
    enabled,
    queryFn: async ({ pageParam }) => {
      const { data } = await api.get<PostsPage>(`/users/${name}/posts`, {
        params: { limit: 10, cursor: pageParam },
      });
      return data;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}