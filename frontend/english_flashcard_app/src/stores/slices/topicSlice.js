import { createSlice } from "@reduxjs/toolkit";
import {
  getTopicThunk,
  getMembersThunk,
  updateTopicThunk,
  updateTopicMembersThunk,
  memberInteractTopicThunk,
} from "../actions/topicAction";
import { getVocabsThunk, updateVocabThunk } from "../actions/vocabAction";

const initialState = {
  topic: null,
  vocabs: {
    items: [],
    pagination: null,
  },
  members: [],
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
      });
  },
});

export const {
  clearTopicDetail,
  setVocabItems,
  removeVocab,
  resetForceReloadVocab,
} = topicSlice.actions;

export default topicSlice.reducer;
