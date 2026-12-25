export type User = {
  id: string;
  username: string;
  email: string;
  fullName?: string;
  bio?: string;
  avatar?: string;
  isVerified: boolean;
  role: "user" | "admin";
  createdAt: string;
};

export type ApiUser = Omit<User, "username"> & { userName: string };

export type PostAuthor = {
  id: string;
  username: string;
  fullName?: string;
  avatar?: string;
};

export type PostMedia = {
  url: string;
  type: "image" | "video";
  width?: number;
  height?: number;
};

export type Post = {
  id: string;
  author: PostAuthor;
  caption: string;
  media: PostMedia[];
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
  bookmarkedByMe: boolean;
  createdAt: string;
  updatedAt: string;
  editedAt: string | null;
};

export type PostsPage = {
  posts: Post[];
  nextCursor: string | null;
};                        
export type AuthResponse = {
  user: ApiUser;
  token: string;
};

export type Comment = {
  id: string;
  postId: string;
  author: PostAuthor;
  text: string;
  createdAt: string;
};

export type CommentsPage = {
  comments: Comment[];
  nextCursor: string | null;
};

export type PublicProfile = {
  id: string;
  username: string;
  fullName?: string;
  bio?: string;
  avatar?: string;
  createdAt: string;
};
export type AdminUser = User & {
  isSuspended: boolean;
  providers: string[];
  updatedAt: string;
};

export type AdminStats = {
  total: number;
  verified: number;
  unverified: number;
  suspended: number;
  admins: number;
  newThisWeek: number;
};

export type AdminUsersPage = {
  users: AdminUser[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
export type ApiPublicProfile = Omit<PublicProfile, "username"> & { userName: string };