import { callApi } from "./apiService";
import type {
  ApiCallOptions,
  ApiResp,
  GetVocabsRequest,
  GetVocabRequest,
  CreateVocabularyRequest,
  UpdateVocabularyRequest,
  ImportVocabulariesRequest,
  Vocabulary,
} from "../types";

export const getVocabs = async (
  topicId: string | number,
  options: ApiCallOptions<GetVocabsRequest> = {},
): Promise<ApiResp<Vocabulary[]>> =>
  callApi<Vocabulary[]>(`topics/${topicId}/vocabularies/`, {
    method: "GET",
    ...options,
  });

export const getVocab = async (
  topicId: string | number,
  id: string | number,
  options: ApiCallOptions<GetVocabRequest> = {},
): Promise<ApiResp<Vocabulary>> =>
  callApi<Vocabulary>(`topics/${topicId}/vocabularies/${id}/`, {
    method: "GET",
    ...options,
  });

export const updateVocab = async (
  topicId: string | number,
  id: string | number,
  data: UpdateVocabularyRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<Vocabulary>> =>
  callApi<Vocabulary>(`topics/${topicId}/vocabularies/${id}/`, {
    method: "PUT",
    body: JSON.stringify(data),
    ...options,
  });

export const createVocab = async (
  topicId: string | number,
  data: CreateVocabularyRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<Vocabulary>> =>
  callApi<Vocabulary>(`topics/${topicId}/vocabularies/`, {
    method: "POST",
    body: JSON.stringify(data),
    ...options,
  });

export const importVocabs = async (
  topicId: string | number,
  data: ImportVocabulariesRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<Vocabulary[]>> =>
  callApi<Vocabulary[]>(`topics/${topicId}/vocabularies/import/`, {
    method: "POST",
    body: JSON.stringify(data),
    ...options,
  });

export const deleteVocab = async (
  topicId: string | number,
  id: string | number,
  options: ApiCallOptions = {},
): Promise<ApiResp<void>> =>
  callApi<void>(`topics/${topicId}/vocabularies/${id}/`, {
    method: "DELETE",
    ...options,
  });

export const deleteAllVocabs = async (
  topicId: string | number,
  options: ApiCallOptions = {},
): Promise<ApiResp<void>> =>
  callApi<void>(`topics/${topicId}/vocabularies/bulk-delete/`, {
    method: "DELETE",
    ...options,
  });
