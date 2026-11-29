import { createSlice, isAnyOf } from "@reduxjs/toolkit";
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
} from "../actions/vocabAction";

const matchesVocabFilters = (vocab, filters = {}) => {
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
    const creatorId = vocab.created_by?.id
      ?? vocab.created_by_id
      ?? vocab.created_by;
    if (parseInt(creatorId) !== parseInt(createdBy)) {
      return false;
    }
  }

  return true;
};

const initialState = {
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
    setVocabItems: (state, action) => {
      state.vocabs.items = action.payload;
    },
    setVocabFilters: (state, action) => {
      state.vocabFilters = {
        text_search: action.payload.text_search ?? "",
        created_by: action.payload.created_by ?? "",
        page: Number(action.payload.page) || 1,
      };
    },
    removeVocab: (state, action) => {
      state.vocabs.items = state.vocabs.items.filter(
        (item) => item.id != action.payload,
      );
    },
    resetForceReloadVocab: (state) => {
      state.force_reload_vocab = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTopicThunk.fulfilled, (state, action) => {
        state.topic = action.payload;
      })
      .addCase(getVocabsThunk.fulfilled, (state, action) => {
        state.vocabs = action.payload;
        state.force_reload_vocab = false;
      })
      .addCase(getMembersThunk.fulfilled, (state, action) => {
        state.members = action.payload;
      })
      .addCase(updateVocabThunk.fulfilled, (state, action) => {
        const updatedVocab = action.payload;
        if (!updatedVocab) return;

        const index = state.vocabs.items.findIndex(
          (item) => parseInt(item.id) === parseInt(updatedVocab.id),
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
      .addCase(updateTopicThunk.fulfilled, (state, action) => {
        const updatedTopic = action.payload;
        if (!state.topic || !updatedTopic
          || parseInt(state.topic.id) !== parseInt(updatedTopic.id)) {
          return;
        }
        state.topic = { ...state.topic, ...updatedTopic };
      })
      .addCase(updateTopicMembersThunk.fulfilled, (state, action) => {
        const updatedItems = action.payload;
        if (!Array.isArray(updatedItems)) return;

        updatedItems.forEach((updatedItem) => {
          const memberId = updatedItem.member ?? updatedItem.member_id;
          const index = state.members.findIndex(
            (member) => parseInt(member.member_id) === parseInt(memberId),
          );
          if (updatedItem.is_remove) {
            if (index !== -1) state.members.splice(index, 1);
          } else if (index !== -1) {
            state.members[index] = {
              ...state.members[index],
              ...updatedItem,
            };
          }
        });
      })
      .addCase(memberInteractTopicThunk.fulfilled, (state, action) => {
        const { id, current_member } = action.payload;
        if (!state.topic || parseInt(state.topic.id) !== parseInt(id)) return;

        state.topic.current_member = {
          ...state.topic.current_member,
          ...current_member,
        };
      })
      .addMatcher(
        isAnyOf(createVocabThunk.fulfilled, importVocabThunk.fulfilled),
        (state, action) => {
          const createdVocab = Array.isArray(action.payload)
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
  removeVocab,
  resetForceReloadVocab,
} = topicSlice.actions;

export default topicSlice.reducer;
