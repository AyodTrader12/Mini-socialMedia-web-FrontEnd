import type { ApiPublicProfile, ApiUser, PublicProfile, User } from "../types/Api";

export function normalizeUser(apiUser: ApiUser): User {
  const { userName, ...user } = apiUser;
  return { ...user, username: userName };
}

export function normalizePublicProfile(apiProfile: ApiPublicProfile | PublicProfile): PublicProfile {
  if (!("userName" in apiProfile)) return apiProfile;

  const { userName, ...profile } = apiProfile;
  return { ...profile, username: userName };
}
