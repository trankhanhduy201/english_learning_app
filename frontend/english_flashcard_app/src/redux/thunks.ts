import type { UnknownAction } from "@reduxjs/toolkit";
import type { ApiErrors, ApiPaginationMeta, ApiStatus } from "../types/api";
import type {
  CreateTopicRequest,
  GetTopicsRequest,
  TopicMember,
  UpdateTopicMemberRequest,
  UpdateTopicRequest,
  TopicMemberPermissions,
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

export interface TopicIdThunkArgs {
  topicId: number;
}

export interface VocabIdThunkArgs {
  vocabId: number;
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

export interface GetTopicsThunkArgs {
  filters: GetTopicsRequest;
}

export interface CreateTopicThunkArgs {
  data: CreateTopicRequest;
}

export type UpdateTopicThunkArgs =
  TopicIdThunkArgs
  & { data: UpdateTopicRequest };

export type UpdateTopicMembersThunkArgs =
  TopicIdThunkArgs
  & { data: UpdateTopicMemberRequest[] };

export type TopicInteractionThunkArgs =
  TopicIdThunkArgs
  & { action: "join" | "leave" };

export interface TopicInteractionResult {
  id: number;
  current_member: TopicMemberPermissions;
}

export type ImportVocabThunkArgs =
  TopicIdThunkArgs
  & { data: ImportVocabulariesRequest };

export type GetVocabsThunkArgs =
  TopicIdThunkArgs
  & {
    inclTranslations?: boolean;
    filters?: GetVocabsRequest;
  };

export type GetVocabThunkArgs =
  TopicIdThunkArgs & VocabIdThunkArgs
  & { inclTranslations?: boolean };

export type CreateVocabThunkArgs =
  TopicIdThunkArgs
  & { data: CreateVocabularyRequest };

export type UpdateVocabThunkArgs =
  TopicIdThunkArgs & VocabIdThunkArgs
  & { data: UpdateVocabularyRequest };

export type DeleteVocabThunkArgs =
  TopicIdThunkArgs & VocabIdThunkArgs
  & { params?: { _form_name?: string } };

export type DeleteAllVocabThunkArgs = TopicIdThunkArgs;

export interface UpdateProfileThunkArgs {
  data: UpdateProfileRequest;
}
