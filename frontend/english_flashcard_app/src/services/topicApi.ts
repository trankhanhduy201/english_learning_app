import { callApi } from "./apiService";
import type { ApiCallOptions, ApiResp } from "./apiService.types";
import type {
  GetTopicsRequest,
  CreateTopicRequest,
  UpdateTopicRequest,
  UpdateTopicMemberRequest,
  TopicData,
  TopicMemberData,
  TopicMemberPermissions,
} from "./topicApi.types";

export type {
  GetTopicsRequest,
  CreateTopicRequest,
  UpdateTopicRequest,
  UpdateTopicMemberRequest,
  TopicData,
  TopicMemberData,
  TopicMemberPermissions,
} from "./topicApi.types";

export const getTopics = async (
  filters: GetTopicsRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<TopicData[]>> => {
  const queryString = new URLSearchParams(
    Object.entries(filters).reduce<Record<string, string>>(
      (params, [key, value]) => {
        params[key] = String(value);
        return params;
      },
      {},
    ),
  ).toString();

  return callApi<TopicData[]>(`topics?${queryString}`, {
    method: "GET",
    ...options,
  });
};

export const getMembers = async (
  id: string | number,
  options: ApiCallOptions = {},
): Promise<ApiResp<TopicMemberData[]>> =>
  callApi<TopicMemberData[]>(`topics/${id}/members`, {
    method: "GET",
    ...options,
  });

export const getTopicById = async (
  id: string | number,
  options: ApiCallOptions = {},
): Promise<ApiResp<TopicData>> =>
  callApi<TopicData>(`topics/${id}`, {
    method: "GET",
    ...options,
  });

export const createTopic = async (
  data: CreateTopicRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<TopicData>> =>
  callApi<TopicData>("topics/", {
    method: "POST",
    body: JSON.stringify(data),
    ...options,
  });

export const updateTopic = async (
  id: string | number,
  data: UpdateTopicRequest,
  options: ApiCallOptions = {},
): Promise<ApiResp<TopicData>> =>
  callApi<TopicData>(`topics/${id}/`, {
    method: "PUT",
    body: JSON.stringify(data),
    ...options,
  });

export const deleteTopic = async (
  id: string | number,
  options: ApiCallOptions = {},
): Promise<ApiResp<void>> =>
  callApi<void>(`topics/${id}/`, {
    method: "DELETE",
    ...options,
  });

export const joinTopic = async (
  id: string | number,
  options: ApiCallOptions = {},
): Promise<ApiResp<TopicMemberPermissions>> =>
  callApi<TopicMemberPermissions>(`topics/${id}/join/`, {
    method: "POST",
    ...options,
  });

export const leaveTopic = async (
  id: string | number,
  options: ApiCallOptions = {},
): Promise<ApiResp<TopicMemberPermissions>> =>
  callApi<TopicMemberPermissions>(`topics/${id}/leave/`, {
    method: "POST",
    ...options,
  });

export const deleteTopics = async (
  options: ApiCallOptions = {},
): Promise<ApiResp<void>> =>
  callApi<void>("topics/bulk-delete/", {
    method: "DELETE",
    ...options,
  });

export const updateTopicMembers = async (
  id: string | number,
  data: UpdateTopicMemberRequest[],
  options: ApiCallOptions = {},
): Promise<ApiResp<UpdateTopicMemberRequest[]>> =>
  callApi<UpdateTopicMemberRequest[]>(`topics/${id}/members/`, {
    method: "PUT",
    body: JSON.stringify(data),
    ...options,
  });
