import { createAsyncThunk } from '@reduxjs/toolkit';
import { Api } from '../../../../../services/api';
import { CL_MY_CONTESTS } from './cl-my-contests-action-types';

export const fetchCLMyContests = createAsyncThunk(CL_MY_CONTESTS, Api.getCLMyContests)