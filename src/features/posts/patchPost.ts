import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import type { Post, PostsPage } from "../../types/Api";

// Every cached list that holds posts. Add ["userPosts"] here's already covered for Day 19.
const LIST_KEYS = [["feed"], ["saved"], ["userPosts"]] as const;

export function patchPost(qc: QueryClient, postId: string, update: (post: Post) => Post) {
  // The single-post page
  qc.setQueryData<Post>(["post", postId], (old) => (old ? update(old) : old));

  // Every paginated list
  for (const key of LIST_KEYS) {
    qc.setQueriesData<InfiniteData<PostsPage, string | undefined>>({ queryKey: key }, (old) => {
      if (!old) return old;
      return {
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          posts: page.posts.map((p) => (p.id === postId ? update(p) : p)),
        })),
      };
    });
  }
}


/** Removes a deleted post from every cached list, and drops its own caches. */
export function removePost(qc: QueryClient, postId: string) {
  for (const key of LIST_KEYS) {
    qc.setQueriesData<InfiniteData<PostsPage, string | undefined>>({ queryKey: key }, (old) => {
      if (!old) return old;
      return {
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          posts: page.posts.filter((p) => p.id !== postId),
        })),
      };
    });
  }
  qc.removeQueries({ queryKey: ["post", postId], exact: true });
  qc.removeQueries({ queryKey: ["comments", postId] });
}