import remoteConfig from "@react-native-firebase/remote-config";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { stat } from "react-native-fs";

export interface RemoteConfigState {
  reviewPopupMessageThreshold: number;
  loading: boolean;
  minVersion: number;
  updateText: string[];
  open_direct_gameplay: boolean;
  idleAppRestartTime: number;
  enable_expert_tab: boolean;
  voice_duration_devide_number: number;
  stories_timeout: number;
  forceUpdate: string;
  isStoryEnabled: boolean;
  internalUsers: string[];
  low_balance_journey: number;
  astro_char_per_sec: number;
  chat_char_per_sec: number
}

const initialState: RemoteConfigState = {
  reviewPopupMessageThreshold: 0,
  loading: false,
  minVersion: 0,
  updateText: [],
  open_direct_gameplay: false,
  idleAppRestartTime: 15,
  enable_expert_tab: false,
  voice_duration_devide_number: 2,
  stories_timeout: 30000,
  forceUpdate: 'false',
  isStoryEnabled: true,
  internalUsers: [],
  low_balance_journey: 0,
  astro_char_per_sec: 40,
  chat_char_per_sec: 60
};

export const fetchRemoteConfig = createAsyncThunk(
  "remoteConfig/fetch",
  async () => {
    remoteConfig().setConfigSettings({
      minimumFetchIntervalMillis: 0,
    });

    await remoteConfig().setDefaults({
      review_popup_message_threshold: 0,
      min_version_code: 0,
      update_text: '',
      open_direct_gameplay: false,
      idleAppRestartTime: 15,
      enable_expert_tab: false,
      voice_duration_devide_number: 2,
      stories_timeout: 30000,
      forceUpdate: 'false',
      enable_stories: true,
      astro_char_per_sec: 40,
      chat_char_per_sec: 60
    });

    await remoteConfig().fetchAndActivate();
    const remoteConfigData = remoteConfig().getAll()
    console.log("remoteConfigData?.enable_stories?._value",remoteConfigData?.enable_stories?._value)
    return {
      reviewPopupMessageThreshold: remoteConfigData?.review_popup_message_threshold?._value,
      min_version_code: remoteConfigData?.min_version_code?._value,
      update_text: remoteConfigData?.update_text?._value ? remoteConfigData?.update_text?.asString() : [],
      open_direct_gameplay: remoteConfigData?.open_direct_gameplay?._value,
      idleAppRestartTime: remoteConfigData?.idleAppRestartTime?._value || 15,
      enable_expert_tab: remoteConfigData?.enable_expert_tab?._value,
      voice_duration_devide_number: remoteConfigData?.voice_duration_devide_number?._value,
      stories_timeout: remoteConfigData?.stories_timeout?._value,
      forceUpdate: remoteConfigData?.forceUpdate?._value,
      isStoryEnabled: remoteConfigData?.enable_stories?._value === true ||remoteConfigData?.enable_stories?._value === 'true',
      internalUsers: remoteConfigData?.internal_users?._value ? remoteConfigData?.internal_users?.asString() : [],
      low_balance_journey: remoteConfigData?.low_balance_journey?._value || 0,
      astro_char_per_sec: remoteConfigData?.astro_char_per_sec?._value,
      chat_char_per_sec: remoteConfigData?.chat_char_per_sec?._value,
    };
  }
);

const remoteConfigSlice = createSlice({
  name: "remoteConfig",
  initialState,
  reducers: {
    setManualConfig: (
      state,
      action: PayloadAction<Partial<RemoteConfigState>>
    ) => {
      return { ...state, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRemoteConfig.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchRemoteConfig.fulfilled, (state, action) => {
        let allowedIds: string[] = [];
        try {
          allowedIds = JSON.parse(action?.payload?.internalUsers || '[]');
        } catch (e) {
          console.log('Parse error', e);
        }
        let releaseNotes: string[] = [];
        try {
          releaseNotes = JSON.parse(action?.payload?.update_text || '[]');
        } catch (e) {
          console.log('Parse error', e);
        }
        state.reviewPopupMessageThreshold = action.payload.reviewPopupMessageThreshold;
        state.minVersion = action.payload.min_version_code;
        state.updateText = releaseNotes
        state.open_direct_gameplay = action.payload.open_direct_gameplay
        state.idleAppRestartTime = action.payload.idleAppRestartTime;
        state.enable_expert_tab = action.payload.enable_expert_tab;
        state.loading = false;
        state.voice_duration_devide_number = action.payload.voice_duration_devide_number;
        state.stories_timeout = action?.payload?.stories_timeout;
        state.forceUpdate = action?.payload?.forceUpdate;
        state.isStoryEnabled = action?.payload?.isStoryEnabled;
        state.internalUsers = allowedIds;
        state.low_balance_journey = action?.payload?.low_balance_journey || 0;
        state.astro_char_per_sec = action?.payload?.astro_char_per_sec || 40;
        state.chat_char_per_sec = action?.payload?.chat_char_per_sec || 60
      })
      .addCase(fetchRemoteConfig.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { setManualConfig } = remoteConfigSlice.actions;
export default remoteConfigSlice.reducer;
