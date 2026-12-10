// Request types

export interface UpdateProfileRequest {
  first_name: string;
  last_name: string;
  email: string;
  avatar?: string | null;
  bio?: string | null;
}

// Response data types

export interface UserProfileData {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  avatar: string | null;
  bio: string;
  full_name: string;
}
