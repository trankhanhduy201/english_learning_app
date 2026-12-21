import * as topicApi from "../../services/topicApi";
import {
  createThunkWithCallback,
  dispatchSuccessAlert,
  rejectWithErrorValue,
} from "./commonAction";
import type {
  ApiErrors,
  Topic,
  TopicMember,
  TopicMemberPermissions,
  PaginationResult,
  ErrorResult,
  SuccessResult,
} from "../../types";
import type {
  TopicIdThunkArgs,
  GetTopicsThunkArgs,
  CreateTopicThunkArgs,
  UpdateTopicThunkArgs,
  UpdateTopicMembersThunkArgs,
  TopicInteractionThunkArgs,
  TopicInteractionResult,
} from "../../types/redux/thunks";

export const getMembersThunk = createThunkWithCallback<
  TopicIdThunkArgs,
  TopicMember[],
  ErrorResult<ApiErrors>
>(
  "topic/members/get",
  async ({ topicId }, { dispatch, rejectWithValue }) => {
    const response = await topicApi.getMembers(topicId);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    return response.data ?? [];
  },
);

export const getTopicsThunk = createThunkWithCallback<
  GetTopicsThunkArgs,
  PaginationResult<Topic>,
  ErrorResult<ApiErrors>
>(
  "topics/get",
  async ({ filters }, { dispatch, rejectWithValue }) => {
    const response = await topicApi.getTopics(filters);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    return {
      items: response.data ?? [],
      pagination: response.meta?.paginations ?? null,
    };
  },
);

export const getTopicThunk = createThunkWithCallback<
  TopicIdThunkArgs,
  Topic,
  ErrorResult<ApiErrors>
>(
  "topic/get",
  async ({ topicId }, { dispatch, rejectWithValue }) => {
    const response = await topicApi.getTopicById(topicId);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    if (!response.data) {
      throw new Error("Topic response has no data");
    }
    return response.data;
  },
);

export const createTopicThunk = createThunkWithCallback<
  CreateTopicThunkArgs,
  Topic,
  ErrorResult<ApiErrors>
>(
  "topic/create",
  async ({ data }, { dispatch, rejectWithValue }) => {
    const response = await topicApi.createTopic(data);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    dispatchSuccessAlert(dispatch, "Topic is created successfully");
    if (!response.data) {
      throw new Error("Topic create response has no data");
    }
    return response.data;
  },
);

export const updateTopicThunk = createThunkWithCallback<
  UpdateTopicThunkArgs,
  Topic,
  ErrorResult<ApiErrors>
>(
  "topic/update",
  async ({ topicId, data }, { dispatch, rejectWithValue }) => {
    const response = await topicApi.updateTopic(topicId, data);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    dispatchSuccessAlert(dispatch, "Topic is updated successfully");
    if (!response.data) {
      throw new Error("Topic update response has no data");
    }
    return response.data;
  },
);

export const deleteTopicThunk = createThunkWithCallback<
  TopicIdThunkArgs,
  { id: number },
  ErrorResult<ApiErrors>
>(
  "topic/delete",
  async ({ topicId }, { dispatch, rejectWithValue }) => {
    const response = await topicApi.deleteTopic(topicId);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    dispatchSuccessAlert(dispatch, "Topic is deleted successfully");
    return { id: topicId };
  },
);

export const deleteTopicsThunk = createThunkWithCallback<
  void,
  SuccessResult,
  ErrorResult<ApiErrors>
>(
  "topics/delete",
  async (_, { dispatch }) => {
    await topicApi.deleteTopics();
    dispatchSuccessAlert(dispatch, "Topics are deleted successfully");
    return { status: "success" };
  },
);

export const updateTopicMembersThunk = createThunkWithCallback<
  UpdateTopicMembersThunkArgs,
  TopicMember[],
  ErrorResult<ApiErrors>
>(
  "topic/members/update",
  async ({ topicId, data }, { dispatch, rejectWithValue }) => {
    const response = await topicApi.updateTopicMembers(topicId, data);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    return response.data ?? [];
  },
);

export const memberInteractTopicThunk = createThunkWithCallback<
  TopicInteractionThunkArgs,
  TopicInteractionResult,
  ErrorResult<ApiErrors>
>(
  "topic/member/interact",
  async ({ topicId, action }, { dispatch, rejectWithValue }) => {
    const response = action === "join"
      ? await topicApi.joinTopic(topicId)
      : await topicApi.leaveTopic(topicId);

    if (response.status === "success") {
      if (!response.data) {
        throw new Error("Topic interaction response has no data");
      }
      dispatchSuccessAlert(
        dispatch,
        action === "join"
          ? "Joined topic successfully"
          : "Left topic successfully",
      );
      return { 
        id: topicId,
        current_member: response.data
      };
    }

    return rejectWithErrorValue(
      dispatch,
      rejectWithValue,
      response.errors ?? [],
    );
  },
);
