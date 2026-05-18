import { createAsyncThunk } from '@reduxjs/toolkit';
import { Api } from '../../../../../services/api';
import { getCreatorDetails } from '../../ludo-live-contests/action/ludo-live-contests-action';

export interface LudoLiveStatusPayload {
  isLive: boolean;
}

export interface LudoLiveStatusResponse {
  status: number;
  message: string;
  data?: any;
}

export const updateLudoLiveStatus = createAsyncThunk<
  LudoLiveStatusResponse,
  LudoLiveStatusPayload,
  { rejectValue: string }
>(
  'ludoLive/updateLiveStatus',
  async (payload: LudoLiveStatusPayload, { rejectWithValue, dispatch }) => {
    try {
      const response = await Api.updateLudoLiveStatus({ isLive: payload.isLive });
      
      // After successful update, fetch all contests
      await dispatch(getCreatorDetails());
      
      return response;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || 'Failed to update live status');
    }
  }
); 