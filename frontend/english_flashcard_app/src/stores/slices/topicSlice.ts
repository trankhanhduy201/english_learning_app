import { createSlice, isAnyOf, type PayloadAction } from "@reduxjs/toolkit";
import type { TopicState } from "../../types/redux/slices";
import type {
  Topic,
  TopicMember,
  TPaginationResult,
  TSuccessResult,
  Vocabulary,
} from "../../types";
import type { TopicInteractionResult } from "../../types/redux/thunks";
import {
  getTopicThunk,
  getMembersThunk,
  updateTopicThunk,
  updateTopicMembersThunk,
  memberInteractTopicThunk,
} from "../actions/topicAction";
import {
  getVocabsThunk,
  createVocabThunk,
  importVocabThunk,
  updateVocabThunk,
  deleteVocabThunk,
  deleteAllVocabThunk,
} from "../actions/vocabAction";

const matchesVocabFilters = (
  vocab: Vocabulary,
  filters: TopicState["vocabFilters"],
): boolean => {
  const textSearch = (filters.text_search ?? "").trim().toLowerCase();
  if (textSearch) {
    const word = (vocab.word ?? "").toLowerCase();
    const descriptions = (vocab.descriptions ?? "").toLowerCase();
    if (!word.includes(textSearch) && !descriptions.includes(textSearch)) {
      return false;
    }
  }

  const createdBy = filters.created_by;
  if (createdBy) {
    const creatorId = vocab.created_by?.id;
    if (Number(creatorId) !== Number(createdBy)) {
      return false;
    }
  }

  return true;
};

const initialState: TopicState = {
  topic: null,
  vocabs: {
    items: [],
    pagination: null,
  },
  members: [],
  vocabFilters: {
    text_search: "",
    created_by: "",
    page: 1,
  },
  force_reload_vocab: false,
};

const topicSlice = createSlice({
  name: "topicDetail",
  initialState,
  reducers: {
    clearTopicDetail: () => initialState,
    setVocabItems: (state, action: PayloadAction<Vocabulary[]>) => {
      state.vocabs.items = action.payload;
    },
    setVocabFilters: (
      state,
      action: PayloadAction<Partial<TopicState["vocabFilters"]>>,
    ) => {
      state.vocabFilters = {
        text_search: action.payload.text_search ?? "",
        created_by: action.payload.created_by ?? "",
        page: Number(action.payload.page) || 1,
      };
    },
    resetForceReloadVocab: (state) => {
      state.force_reload_vocab = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(
        getTopicThunk.fulfilled,
        (state, action: PayloadAction<Topic>) => {
        state.topic = action.payload;
      })
      .addCase(
        getVocabsThunk.fulfilled,
        (state, action: PayloadAction<TPaginationResult<Vocabulary>>) => {
        state.vocabs = action.payload;
        state.force_reload_vocab = false;
      })
      .addCase(
        getMembersThunk.fulfilled,
        (state, action: PayloadAction<TopicMember[]>) => {
        state.members = action.payload;
      })
      .addCase(
        deleteVocabThunk.fulfilled,
        (state, action: PayloadAction<{ id: number }>) => {
        const deletedVocab = action.payload;
        if (!deletedVocab?.id) return;

        state.vocabs.items = state.vocabs.items.filter(
          (item) => item.id !== deletedVocab.id,
        );

        if (state.vocabs.pagination) {
          const prevTotalPage = state.vocabs.pagination.total_pages;
          const pageSize = state.vocabs.pagination.page_size ?? 20;
          const totalItems = Math.max(0, (state.vocabs.pagination.total_items ?? 0) - 1);
          const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
          const workingPage = Number(state.vocabs.pagination.current_page ?? 1);
          const targetPage = Math.min(workingPage, totalPages);

          state.vocabs.pagination.total_items = totalItems;
          state.vocabs.pagination.total_pages = totalPages;
          state.vocabs.pagination.current_page = targetPage;
          state.vocabFilters.page = targetPage;
          if (workingPage !== targetPage || workingPage < prevTotalPage) {
            state.force_reload_vocab = true;
          }
        }
      })
      .addCase(
        deleteAllVocabThunk.fulfilled,
        (state, _action: PayloadAction<TSuccessResult<{ topic_id: number }>>) => {
        state.vocabFilters.page = 1;
        state.force_reload_vocab = true;
      })
      .addCase(
        updateVocabThunk.fulfilled,
        (state, action: PayloadAction<Vocabulary>) => {
        const updatedVocab = action.payload;
        if (!updatedVocab) return;

        const index = state.vocabs.items.findIndex(
          (item) => item.id === updatedVocab.id,
        );
        if (index !== -1) {
          state.vocabs.items[index] = {
            ...state.vocabs.items[index],
            ...updatedVocab,
          };
        } else {
          state.force_reload_vocab = true;
        }
      })
      .addCase(
        updateTopicThunk.fulfilled,
        (state, action: PayloadAction<Topic>) => {
        const updatedTopic = action.payload;
        if (!state.topic || !updatedTopic || state.topic.id !== updatedTopic.id) {
          return;
        }
        state.topic = { ...state.topic, ...updatedTopic };
      })
      .addCase(
        updateTopicMembersThunk.fulfilled,
        (state, action: PayloadAction<TopicMember[]>) => {
        const updatedItems = action.payload;
        if (!Array.isArray(updatedItems)) return;

        updatedItems.forEach((updatedItem) => {
          const memberId = updatedItem.member ?? updatedItem.member_id;
          const index = state.members.findIndex(
            (member) => member.member_id === String(memberId),
          );
          const isRemove = "is_remove" in updatedItem && updatedItem.is_remove === true;
          if (isRemove) {
            if (index !== -1) state.members.splice(index, 1);
          } else if (index !== -1) {
            state.members[index] = {
              ...state.members[index],
              ...updatedItem,
            };
          }
        });
      })
      .addCase(
        memberInteractTopicThunk.fulfilled,
        (state, action: PayloadAction<TopicInteractionResult>) => {
        const { id, current_member } = action.payload;
        if (!state.topic || state.topic.id !== id) return;

        state.topic.current_member = {
          ...state.topic.current_member,
          ...current_member,
        };
      })
      .addMatcher(
        isAnyOf(createVocabThunk.fulfilled, importVocabThunk.fulfilled),
        (state, action: PayloadAction<Vocabulary | Vocabulary[]>) => {
          const createdVocab: Vocabulary[] = Array.isArray(action.payload)
            ? action.payload
            : action.payload && typeof action.payload === "object"
              ? [action.payload]
              : [];
          if (createdVocab.length === 0) return;

          const matchingVocabs = createdVocab.filter(
            (vocab) => matchesVocabFilters(vocab, state.vocabFilters),
          );
          if (matchingVocabs.length === 0) return;

          const pageSize = state.vocabs.pagination?.page_size ?? 20;
          const remainingSlots = pageSize - state.vocabs.items.length;

          if (remainingSlots >= matchingVocabs.length) {
            state.vocabs.items.push(...matchingVocabs);
          }

          if (state.vocabs.pagination) {
            const oldTotalItems = state.vocabs.pagination.total_items ?? 0;
            const oldTotalPages = state.vocabs.pagination.total_pages
              ?? Math.max(1, Math.ceil(oldTotalItems / pageSize));
            const totalItems = oldTotalItems + matchingVocabs.length;
            const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

            state.vocabs.pagination.total_items = totalItems;
            state.vocabs.pagination.total_pages = totalPages;

            if (totalPages > oldTotalPages) {
              state.force_reload_vocab = true;
            }
          }
        },
      );
  },
});

export const {
  clearTopicDetail,
  setVocabItems,
  setVocabFilters,
  resetForceReloadVocab,
} = topicSlice.actions;

export default topicSlice.reducer;
