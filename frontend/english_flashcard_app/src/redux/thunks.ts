import type { UnknownAction } from "@reduxjs/toolkit";
import type { ApiErrors, ApiPaginationMeta, ApiStatus } from "../types/api";
import type {
  CreateTopicRequest,
  GetTopicsRequest,
  TopicMember,
  UpdateTopicMemberRequest,
  UpdateTopicRequest,
} from "../types/topics";
import type {
  CreateVocabularyRequest,
  GetVocabsRequest,
  ImportVocabulariesRequest,
  UpdateVocabularyRequest,
} from "../types/vocabularies";
import type {
  LoginRequest,
  RegisterUserRequest,
  RevokeTokensRequest,
} from "../types/auth";
import type { UpdateProfileRequest } from "../types/users";

export type TSuccessResult<T = void> =
  [T] extends [void]
    ? { status: Extract<ApiStatus, "success"> }
    : { status: Extract<ApiStatus, "success">; data: T };

export type TErrorResult<T = ApiErrors> = {
  status: Extract<ApiStatus, "error">;
  errors: T;
};

export interface TPaginationResult<T> {
  items: T[];
  pagination: ApiPaginationMeta["paginations"] | null;
}

export interface LoginThunkArgs {
  data: LoginRequest;
}

export interface LogoutThunkArgs {
  revokeTokenPermanent: boolean;
}

export interface RegisterThunkArgs {
  data: RegisterUserRequest;
}

export interface RefreshTokenThunkArgs {
  originalAction: UnknownAction;
}

export type RevokeTokensThunkArgs = RevokeTokensRequest;

export interface TopicIdThunkArgs {
  topicId: number;
}

export interface GetTopicsThunkArgs {
  filters: GetTopicsRequest;
}

export interface CreateTopicThunkArgs {
  data: CreateTopicRequest;
}

export interface UpdateTopicThunkArgs {
  topicId: number;
  data: UpdateTopicRequest;
}

export interface UpdateTopicMembersThunkArgs {
  topicId: number;
  data: UpdateTopicMemberRequest[];
}

export interface TopicInteractionThunkArgs {
  topicId: number;
  action: "join" | "leave";
}

export interface ImportVocabThunkArgs {
  topicId: number;
  data: ImportVocabulariesRequest;
}

export interface GetVocabsThunkArgs {
  topicId: number;
  inclTranslations?: boolean;
  filters?: GetVocabsRequest;
}

export interface GetVocabThunkArgs {
  topicId: number;
  vocabId: number;
  inclTranslations?: boolean;
}

export interface CreateVocabThunkArgs {
  topicId: number;
  data: CreateVocabularyRequest;
}

export interface UpdateVocabThunkArgs {
  topicId: number;
  vocabId: number;
  data: UpdateVocabularyRequest;
}

export interface DeleteVocabThunkArgs {
  topicId: number;
  vocabId: number;
  params?: { _form_name?: string };
}

export interface DeleteAllVocabThunkArgs {
  topicId: number;
}

export interface UpdateProfileThunkArgs {
  data: UpdateProfileRequest;
}
