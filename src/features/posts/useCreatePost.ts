import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { api } from "../../lib/Api";
import type { Post, PostsPage } from "../../types/Api";

type Input = {
  caption: string;
  username: string;
  files: File[];
  onProgress: (fraction: number) => void;
  signal: AbortSignal;
};

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ caption, username, files, onProgress, signal }: Input) => {
      const form = new FormData();
      form.append("username", username);
      if (caption) form.append("caption", caption);
      files.forEach((file) => form.append("media", file)); // field name must be "media"

      // No Content-Type header: the browser adds the multipart boundary itself
      const { data } = await api.post<{ post: Post }>("/posts/create-post", form, {
        signal,
        onUploadProgress: (e) => onProgress(e.progress ?? 0),
      });
      return data.post;
    },

    onSuccess: (post) => {
      // Put the new post at the top of the cached feed, with no refetch
      queryClient.setQueryData<InfiniteData<PostsPage, string | undefined>>(["feed"], (old) => {
        if (!old) return old;
        const [first, ...rest] = old.pages;
        return { ...old, pages: [{ ...first, posts: [post, ...first.posts] }, ...rest] };
      });
      queryClient.setQueryData(["post", post.id], post);
      queryClient.invalidateQueries({ queryKey: ["userPosts"], refetchType: "none" });
    },
    // Profile lists: mark stale so they reload the next time they're opened

  });
}