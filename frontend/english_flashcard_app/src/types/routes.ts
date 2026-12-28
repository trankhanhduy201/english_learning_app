import type { ErrorData, ErrorResult } from "./common";
import type {
  CreateTopicRequest,
  Topic,
  UpdateTopicRequest,
} from "./topics";
import type { UpdateProfileRequest } from "./users";
import type { CreateTranslationRequest, UpdateTranslationRequest } from "./translations";
import type { UpdateTopicMemberRequest } from "./topics";

export type ActionResult<T = void, E = ErrorResult<ErrorData>> = T | E;
export type RouteData<T> = Exclude<Awaited<T>, Response>;

export type CreateTopicFormFields = Required<CreateTopicRequest>

export type UpdateTopicFormFields =
  Required<UpdateTopicRequest>
  & { upload_image_remove: boolean };

export type ProfileFormFields = Omit<UpdateProfileRequest, "avatar"> & {
  avatar_remove?: boolean;
  avatar?: File | string | null;
};

export interface VocabularyDetailFormFields {
  word: string;
  descriptions: string | null;
  translations: Record<string, Record<string, CreateTranslationRequest | UpdateTranslationRequest>>;
}

export interface TopicMemberFormFields {
  updating_member_data: Record<string, UpdateTopicMemberRequest>;
}

export interface VocabDeleteParams {
  _form_name?: string;
  _redirect_to_topic?: boolean;
}
