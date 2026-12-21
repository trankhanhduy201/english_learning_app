import * as vocabApi from "../../services/vocabApi";
import {
  createThunkWithCallback,
  dispatchSuccessAlert,
  rejectWithErrorValue,
} from "./commonAction";
import type {
  ApiErrors,
  Vocabulary,
  PaginationResult,
  ErrorResult,
  SuccessResult,
} from "../../types";
import type {
  GetVocabsThunkArgs,
  ImportVocabThunkArgs,
  GetVocabThunkArgs,
  CreateVocabThunkArgs,
  UpdateVocabThunkArgs,
  DeleteVocabThunkArgs,
  DeleteAllVocabThunkArgs,
} from "../../types/redux/thunks";

export const importVocabThunk = createThunkWithCallback<
  ImportVocabThunkArgs,
  Vocabulary[],
  ErrorResult<ApiErrors>
>(
  "vocab/import",
  async ({ topicId, data }, { dispatch, rejectWithValue }) => {
    const response = await vocabApi.importVocabs(topicId, data);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    dispatchSuccessAlert(dispatch, "Vocabs are imported successfully");
    return response.data ?? [];
  },
);

export const getVocabsThunk = createThunkWithCallback<
  GetVocabsThunkArgs,
  PaginationResult<Vocabulary>,
  ErrorResult<ApiErrors>
>(
  "vocabs/get",
  async (
    { topicId, inclTranslations = false, filters = {} },
    { dispatch, rejectWithValue },
  ) => {
    const query = {
      ...(inclTranslations ? { with: "translations" as const } : {}),
      ...filters,
    };
    const response = await vocabApi.getVocabs(topicId, { query });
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

export const getVocabThunk = createThunkWithCallback<
  GetVocabThunkArgs,
  Vocabulary,
  ErrorResult<ApiErrors>
>(
  "vocab/get",
  async (
    { topicId, vocabId, inclTranslations = false },
    { dispatch, rejectWithValue },
  ) => {
    const query = inclTranslations ? { with: "translations" as const } : {};
    const response = await vocabApi.getVocab(topicId, vocabId, { query });
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    if (!response.data) {
      throw new Error("Vocabulary response has no data");
    }
    return response.data;
  },
);

export const createVocabThunk = createThunkWithCallback<
  CreateVocabThunkArgs,
  Vocabulary,
  ErrorResult<ApiErrors>
>(
  "vocab/create",
  async ({ topicId, data }, { dispatch, rejectWithValue }) => {
    const response = await vocabApi.createVocab(topicId, data);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    dispatchSuccessAlert(dispatch, "Vocab is created successfully");
    if (!response.data) {
      throw new Error("Vocabulary create response has no data");
    }
    return response.data;
  },
);

export const updateVocabThunk = createThunkWithCallback<
  UpdateVocabThunkArgs,
  Vocabulary,
  ErrorResult<ApiErrors>
>(
  "vocab/update",
  async ({ topicId, vocabId, data }, { dispatch, rejectWithValue }) => {
    const response = await vocabApi.updateVocab(topicId, vocabId, data);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    dispatchSuccessAlert(dispatch, "Vocab is updated successfully");
    if (!response.data) {
      throw new Error("Vocabulary update response has no data");
    }
    return response.data;
  },
);

export const deleteVocabThunk = createThunkWithCallback<
  DeleteVocabThunkArgs,
  { id: number },
  ErrorResult<ApiErrors>
>(
  "vocab/delete",
  async ({ topicId, vocabId, params }, { dispatch, rejectWithValue }) => {
    const vocabDetailPage = params?._form_name === "deleting_vocab";
    const response = await vocabApi.deleteVocab(topicId, vocabId);
    if (response.status === "error") {
      return rejectWithErrorValue(
        !vocabDetailPage ? dispatch : null,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    dispatchSuccessAlert(dispatch, "Vocab is deleted successfully");
    return { id: vocabId };
  },
);

export const deleteAllVocabThunk = createThunkWithCallback<
  DeleteAllVocabThunkArgs,
  SuccessResult<{ topic_id: number }>,
  ErrorResult<ApiErrors>
>(
  "vocabs/delete",
  async ({ topicId }, { dispatch, rejectWithValue }) => {
    const response = await vocabApi.deleteAllVocabs(topicId);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    dispatchSuccessAlert(dispatch, "All vocabs are deleted successfully");
    return { status: "success", data: { topic_id: topicId } };
  },
);
