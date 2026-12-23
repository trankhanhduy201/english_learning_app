import type { ErrorData, ErrorResult } from "./common";
import type { CreateTopicRequest } from "./topics";
import type { UpdateProfileRequest } from "./users";
import type { UpdateTranslationRequest } from "./translations";
import type { UpdateTopicMemberRequest } from "./topics";

export type ActionResult<T = void> = T | ErrorResult<ErrorData> | Response;
export type RouteData<T> = Exclude<Awaited<T>, Response>;

export type TopicFormFields = Omit<CreateTopicRequest, "upload_image"> & {
  image_remove?: boolean;
  upload_image?: File | string | null;
};

export type ProfileFormFields = Omit<UpdateProfileRequest, "avatar"> & {
  avatar_remove?: boolean;
  avatar?: File | string | null;
};

export interface VocabularyDetailFormFields {
  word: string;
  descriptions: string | null;
  translations: Record<string, Record<string, UpdateTranslationRequest>>;
}

export interface TopicMemberFormFields {
  updating_member_data: Record<string, UpdateTopicMemberRequest>;
}

export interface VocabDeleteParams {
  _form_name?: string;
  _redirect_to_topic?: string;
}
