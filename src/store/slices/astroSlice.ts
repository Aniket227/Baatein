import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Api } from "../../services/api/Api";
import { Astro, CreateKundliReq, CreateKundliResponse, Kundli, LocationSuggestion, UpdateKundliReq, UpdateKundliResponse } from "../../types/astroTypes";

export interface AstroState {
    isLoadingAstro: boolean;
    astrologers: Astro[];
    isLoadingKundlis: boolean;
    kundlis: Kundli[];
    isCreatingKundli: boolean;
    kundliRes: any;
    locationSuggestions: LocationSuggestion[];
    isFetchingLocationSuggestions: boolean;
}

type UpdateKundliPayload = {
    kundliId: string;
    userId: string;
    data: UpdateKundliReq;
  };

const initialState: AstroState = {
    isLoadingAstro: false,
    astrologers: [],
    isLoadingKundlis: false,
    kundlis: [],
    isCreatingKundli: false,
    kundliRes: {},
    locationSuggestions: [],
    isFetchingLocationSuggestions: false
};

export const fetchAstrologer = createAsyncThunk(
    "astrologer/fetch",
    async (expertCategory: string) => {
        try {
            const res = await Api.getAstrologers(expertCategory)
            return res;
        } catch (err) {
            console.log("Error getting astrologers")
        }
    }
);

export const fetchLocationSuggestions = createAsyncThunk(
    "location/fetch",
    async (query: string) => {
        try {
            const res = await Api.getLocationSuggestions(query)
            console.log("location suggestions res: ", res)
            return res;
        } catch (err) {
            console.log("Error getting location suggestions")
        }
    }
);

export const fetchKundlis = createAsyncThunk(
    "kundlis/fetch",
    async (user_id: string) => {
        try {
            const res = await Api.getKundlis(user_id)
            return res;
        } catch (err) {
            console.log("Error getting kundlis")
        }
    }
);

export const createKundli = createAsyncThunk<
    CreateKundliResponse,
    CreateKundliReq
>(
    "astro/createKundli",
    async (req, { rejectWithValue, dispatch }) => {
        try {
            const res = await Api.createKundli(req);
            return res
        } catch (error: any) {
            return rejectWithValue({
                errCode: error?.response?.status,
                message: error?.response?.data?.message || error?.message,
            });
        }
    }
);

export const updateKundli = createAsyncThunk<
  UpdateKundliResponse,
  UpdateKundliPayload
>(
  "astro/updateKundli",
  async ({ kundliId, userId, data }, { rejectWithValue }) => {
    try {
      const res = await Api.updateKundli(kundliId, userId, data);
      return res;
    } catch (error: any) {
      return rejectWithValue({
        errCode: error?.response?.status,
        message: error?.response?.data?.message || error?.message,
      });
    }
  }
);

const astroSlice = createSlice({
    name: "astroSlice",
    initialState,
    reducers: {
        clearLocationSuggestions: (
            state,
        ) => {
            state.locationSuggestions = []
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAstrologer.pending, (state) => {
                state.isLoadingAstro = true
            })
            .addCase(fetchAstrologer.fulfilled, (state, action) => {
                state.astrologers = action?.payload?.data?.agents || []
                state.isLoadingAstro = false
            })
            .addCase(fetchAstrologer.rejected, (state) => {
                state.isLoadingAstro = false
            })
            .addCase(fetchKundlis.pending, (state) => {
                state.isLoadingKundlis = true
            })
            .addCase(fetchKundlis.fulfilled, (state, action) => {
                state.kundlis = action?.payload?.data?.kundlis || []
                state.isLoadingKundlis = false
            })
            .addCase(fetchKundlis.rejected, (state) => {
                state.isLoadingKundlis = false
            })
            .addCase(createKundli.pending, (state) => {
                state.isCreatingKundli = true
            })
            .addCase(createKundli.fulfilled, (state, action) => {
                state.kundliRes = action?.payload?.data
                state.isCreatingKundli = false
            })
            .addCase(createKundli.rejected, (state) => {
                state.isCreatingKundli = false
            })
            .addCase(updateKundli.pending, (state) => {
                state.isCreatingKundli = true
            })
            .addCase(updateKundli.fulfilled, (state, action) => {
                state.kundliRes = action?.payload?.data
                state.isCreatingKundli = false
            })
            .addCase(updateKundli.rejected, (state) => {
                state.isCreatingKundli = false
            })
            .addCase(fetchLocationSuggestions.pending, (state) => {
                state.isFetchingLocationSuggestions = true;
            })
            .addCase(fetchLocationSuggestions.fulfilled, (state, action) => {
                state.locationSuggestions = action?.payload?.data?.suggestions || [];
                state.isFetchingLocationSuggestions = false;
            })
            .addCase(fetchLocationSuggestions.rejected, (state) => {
                state.isFetchingLocationSuggestions = false;
            });
    },
});
export const { clearLocationSuggestions } = astroSlice.actions

export default astroSlice.reducer;
