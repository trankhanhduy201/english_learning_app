import type { QueryParams } from "../types/common";

export type TopicStatus = "private" | "public";
export type LanguageCode = "en" | "vn" | "ja";
export type TopicMemberStatus = "pending" | "read_only" | "editable" | "block";

// Request types

export interface GetTopicsRequest 
  extends QueryParams {
  text_search?: string;
  learning_language?: LanguageCode;
  only_my_topic?: boolean | string;
}

export interface CreateTopicRequest {
  name: string;
  learning_language: LanguageCode;
  status: TopicStatus;
  descriptions?: string | null;
  upload_image?: string | null;
}

export interface UpdateTopicRequest {
  name?: string;
  status?: TopicStatus;
  descriptions?: string | null;
  upload_image?: string | null;
}

export interface UpdateTopicMemberRequest {
  id: number;
  status: TopicMemberStatus;
  is_remove?: boolean;
  member?: number;
}

// Response data types

export interface ImageInfo {
  url: string;
  width?: number | null;
  height?: number | null;
}

export interface TopicAuthor {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  full_name: string;
  avatar?: string | null;
}

export interface TopicMemberPermissions {
  is_owner: boolean;
  is_accepted: boolean;
  is_accepting: boolean;
  has_member_record: boolean;
  is_subcribing: boolean;
  is_blocking: boolean;
}

export interface TopicMemberData {
  id: number;
  status: TopicMemberStatus;
  joined_at: string;
  topic: number;
  member: number;
  member_id: string;
  member_username: string;
  member_name: string;
  member_avatar: string;
  member_permissions: TopicMemberPermissions;
}

export interface TopicData {
  id: number;
  name: string;
  learning_language: LanguageCode;
  status: TopicStatus;
  descriptions: string | null;
  image_info: ImageInfo | null;
  created_by: TopicAuthor | null;
  members: TopicMemberData[];
  current_member: TopicMemberPermissions;
  member_count: number;
  vocab_count: number;
}
