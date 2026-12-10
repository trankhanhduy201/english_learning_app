import type { UserInfo } from "../types/common";

// Request types

export type UpdateProfileRequest = Omit<UserInfo, 'id'>

// Response data types

export type UserProfileData = Required<UserInfo>
