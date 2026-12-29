import type { ErrorData, ErrorResult } from "./common";
import type {
  CreateTopicRequest,
  UpdateTopicRequest,
} from "./topics";
import type { UpdateProfileRequest } from "./users";
import type { CreateTranslationRequest, UpdateTranslationRequest } from "./translations";
import type { UpdateTopicMemberRequest } from "./topics";
import { CreateVocabularyRequest, UpdateVocabularyRequest } from "./vocabularies";
import { RegisterUserRequest } from "./auth";

export type ActionResult<T = void, E = ErrorResult<ErrorData>> = T | E;
export type RouteData<T> = Exclude<Awaited<T>, Response>;

export type CreateTopicFormFields = Required<CreateTopicRequest>

export type UpdateTopicFormFields =
  Required<UpdateTopicRequest>
  & { upload_image_remove: boolean };

export type ProfileFormFields = 
  Required<Omit<UpdateProfileRequest, "avatar">> & {
    avatar_remove?: boolean;
    avatar?: File | string | null;
  };

export type CreateVocabularyFormFields = 
  Required<Omit<CreateVocabularyRequest, "translations">>
  & { translations: Record<string, Record<string, Required<CreateTranslationRequest>>> };

export type UpdateVocabularyFormFields = 
  Required<Omit<UpdateVocabularyRequest, "translations">>
  & { translations: Record<string, Record<string, Required<UpdateTranslationRequest>>> };

export interface TopicMemberFormFields {
  updating_member_data: Record<string, UpdateTopicMemberRequest>;
}

export interface VocabDeleteParams {
  _form_name?: string;
  _redirect_to_topic?: boolean;
}

export type RegisterFormFields = 
  Required<RegisterUserRequest> & {
    re_password: string;
  }