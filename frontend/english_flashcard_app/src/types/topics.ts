import type { ImageInfo } from "./images";
import type { LanguageCode, QueryParams } from "./common";
import type { User } from "./users";

export interface Topic {
  id: number;
  name: string;
  learning_language: LanguageCode;
  status: TopicStatus;
  descriptions: string | null;
  image_info: ImageInfo | null;
  created_by: User | null;
  members: TopicMember[];
  current_member: TopicMemberPermissions;
  member_count: number;
  vocab_count: number;
}

export type TopicStatus = "private" | "public";
export type TopicMemberStatus = "pending" | "read_only" | "editable" | "block";
export type TopicMemberAction = "join" | "leave";

export interface TopicMemberPermissions {
  is_owner: boolean;
  is_accepted: boolean;
  is_accepting: boolean;
  has_member_record: boolean;
  is_subcribing: boolean;
  is_blocking: boolean;
}

export interface TopicMember {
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

export interface GetTopicsRequest extends QueryParams {
  text_search?: string;
  learning_language?: LanguageCode;
  only_my_topic?: boolean | string;
}

export type CreateTopicRequest =
  Pick<Topic, "name" | "learning_language" | "status">
  & Partial<Pick<Topic, "descriptions">>
  & { upload_image?: string | null };

export type UpdateTopicRequest =
  Pick<Topic, "name" | "learning_language" | "status">
  & Partial<Pick<Topic, "descriptions">>
  & { upload_image?: string | null };

export type UpdateTopicMemberRequest =
  Pick<TopicMember, "id" | "status">
  & Partial<Pick<TopicMember, "member">>
  & { is_remove?: boolean };

export type UpdatedTopicMember = TopicMember & { is_remove?: boolean };
