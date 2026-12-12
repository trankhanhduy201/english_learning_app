export interface User {
  id: number;
  username: string;
  email: string | null;
  first_name: string;
  last_name: string;
  full_name: string;
  avatar: string | null;
  bio: string | null;
}

export type UpdateProfileRequest =
  Pick<User, "email" | "first_name" | "last_name">
  & Partial<Pick<User, "avatar" | "bio">>;

export type UserProfile = Required<User>;
