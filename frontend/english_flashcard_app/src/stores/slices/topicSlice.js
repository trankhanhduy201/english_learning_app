import { createSlice } from "@reduxjs/toolkit";
import {
  getTopicThunk,
  updateTopicThunk,
  memberInteractTopicThunk,
} from "../actions/topicAction";

const topicSlice = createSlice({
  name: "topic",
  initialState: null,
  reducers: {
    clearTopic: () => null,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTopicThunk.fulfilled, (_state, action) => action.payload)
      .addCase(updateTopicThunk.fulfilled, (state, action) => {
        const updatedTopic = action.payload;
        if (!state || !updatedTopic
          || parseInt(state.id) !== parseInt(updatedTopic.id)) {
          return state;
        }
        return { ...state, ...updatedTopic };
      })
      .addCase(memberInteractTopicThunk.fulfilled, (state, action) => {
        const { id, current_member } = action.payload;
        if (!state || parseInt(state.id) !== parseInt(id)) return state;

        return {
          ...state,
          current_member: {
            ...state.current_member,
            ...current_member,
          },
        };
      });
  },
});

export const { clearTopic } = topicSlice.actions;

export default topicSlice.reducer;
