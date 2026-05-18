import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AgentItem, StoryItem } from '../../types/stories';
import { Api } from "../../services/api/Api";

interface initialStateData {
    agents: AgentItem[];
    stories: Record<string, StoryItem>;
    isLoading: boolean;
    storiesList: string[];
    myStories: string[]
}

const initialState = {
    agents: [],
    stories: {},
    isLoading: false,
    storiesList: [],
    myStories: []
}

export const getRecentStories = createAsyncThunk("recentStories/get", async (user_id: string, { rejectWithValue }) => {
    try {
        const response = await Api.getRecentStories(user_id)
        return response
    } catch (err) {
        rejectWithValue(err)
    }
})

const storiesSlice = createSlice({
    name: "stories",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(getRecentStories.pending, (state) => {
            state.isLoading = true
        })
        builder.addCase(getRecentStories.fulfilled, (state, action) => {
            console.log("state",action?.payload)
            state.agents = action?.payload?.data?.agents
            state.stories = action?.payload?.data?.stories
            state.storiesList = action.payload?.data?.storiesList
            state.myStories = action?.payload?.data?.myStories
            state.isLoading = false
        })
        builder.addCase(getRecentStories.rejected, (state) => {
            state.isLoading = false
        })
    }
})
export default storiesSlice.reducer