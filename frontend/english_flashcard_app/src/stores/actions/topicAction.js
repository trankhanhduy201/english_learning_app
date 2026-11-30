import * as topicApi from "../../services/topicApi";
import { 
  createThunkWithCallback, 
  dispatchSuccessAlert, 
  rejectWithErrorValue 
} from "./commonAction";

export const getMembersThunk = createThunkWithCallback(
  "topic/members/get",
  async ({ topicId }, { dispatch, rejectWithValue }) => {
    const response = await topicApi.getMembers(topicId);
    if (response.status === "error") {
      return rejectWithErrorValue(dispatch, rejectWithValue, response.errors);
    }
    return response.data ?? [];
  },
);

export const getTopicsThunk = createThunkWithCallback(
  "topics/get",
  async ({ filters }, { dispatch, rejectWithValue }) => {
    const response = await topicApi.getTopics(filters);
    if (response.status === "error") {
      return rejectWithErrorValue(dispatch, rejectWithValue, response.errors);
    }
    return {
      items: response.data ?? [],
      pagination: response.meta?.paginations ?? null,
    };
  },
);

export const getTopicThunk = createThunkWithCallback(
  "topic/get",
  async ({ topicId }, { dispatch, rejectWithValue }) => {
    const response = await topicApi.getTopicById(topicId);
    if (response.status === "error") {
      return rejectWithErrorValue(dispatch, rejectWithValue, response.errors);
    }
    return response.data;
  },
);

export const createTopicThunk = createThunkWithCallback(
  "topic/create",
  async ({ data }, { dispatch, rejectWithValue }) => {
    const response = await topicApi.createTopic(data);
    if (response.status === "error") {
      return rejectWithErrorValue(dispatch, rejectWithValue, response.errors);
    }
    dispatchSuccessAlert(dispatch, "Topic is created successfully");
    return response.data;
  },
);

export const updateTopicThunk = createThunkWithCallback(
  "topic/update",
  async ({ topicId, data }, { dispatch, rejectWithValue }) => {
    const response = await topicApi.updateTopic(topicId, data);
    if (response.status === "error") {
      return rejectWithErrorValue(dispatch, rejectWithValue, response.errors);
    }
    dispatchSuccessAlert(dispatch, "Topic is updated successfully");
    return response.data;
  },
);

export const deleteTopicThunk = createThunkWithCallback(
  "topic/delete",
  async ({ topicId }, { dispatch, rejectWithValue }) => {
    const params = { id: topicId };
    const response = await topicApi.deleteTopic(topicId);
    if (response?.status === "error") {
      return rejectWithErrorValue(dispatch, rejectWithValue, response.errors);
    }

    dispatchSuccessAlert(dispatch, "Topic is deleted successfully");
    return params;
  },
);

export const deleteTopicsThunk = createThunkWithCallback(
  "topics/delete",
  async (_, { dispatch }) => {
    await topicApi.deleteTopics();
    dispatchSuccessAlert(dispatch, "Topics are deleted successfully");
    return {
      status: "success",
    };
  },
);

export const updateTopicMembersThunk = createThunkWithCallback(
  "topic/members/update",
  async ({ topicId, data }, { dispatch, rejectWithValue }) => {
    const response = await topicApi.updateTopicMembers(topicId, data);
    if (response.status === "error") {
      return rejectWithErrorValue(dispatch, rejectWithValue, response.errors);
    }
    dispatchSuccessAlert(dispatch, "Topic members are updated successfully");
    return response.data ?? [];
  },
);

export const memberInteractTopicThunk = createThunkWithCallback(
  "topic/member/interact",
  async ({ topicId, action }, { dispatch, rejectWithValue }) => {
    const params = { id: topicId };
    try {
      let response, message;
      switch (action) {
        case "join":
          response = await topicApi.joinTopic(topicId);
          message = "Joined topic successfully";
          break;
        case "leave":
          response = await topicApi.leaveTopic(topicId);
          message = "Left topic successfully";
          break;
        default:
          throw new Error("Invalid action for interactTopicThunk");
      }

      if (response?.status === "success") {
        dispatchSuccessAlert(dispatch, message);
        return {
          id: topicId,
          current_member: response.data
        };
      }
      return rejectWithErrorValue(dispatch, rejectWithValue, response.errors);
    } catch (error) {
      return rejectWithErrorValue(dispatch, rejectWithValue, [error.message]);
    }
  },
);
