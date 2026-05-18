import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import userSignupSlice from './slices/userSignupSlice';
import userRegisterSlice from './slices/userRegisterSlice';
import userSlice from './slices/userSlice';
import remoteConfigSlice from './slices/remoteConfigSlice';
import storiesSlice from './slices/storiesSlice'
import addCashSlice from './slices/addCashSlice'
import abExpConfigSlice from './slices/abExpConfigSlice'
import astroSlice from './slices/astroSlice'
import developerOptionsSlice from './slices/developerOptionsSlice';
import { appConfigSlice, commonConfigSlice } from './slices';
import aiReducer from './slices/aiSlice';
import { ludoSlice } from '../ludo/redux/actions/ludo-game/ludoGameStore';
import ludoLiveGameReducer from '../ludo/redux/actions/ludo-game/ludoLiveGameStore';
import { emojiSlice } from './slices/emojiSlice';
import { clAllContestsReducer } from '../ludo/redux/actions/ludo-contests/reducer/cl-all-contests-reducer';
import { clMyContestsReducer } from '../ludo/redux/actions/ludo-contests/reducer/cl-my-contests-reducer';
import walletSlice from './slices/walletSlice';
import normalTCMatchMakingReducer from './slices/normalTCMatchMakingSlice';
import normalTCContestPlayersReducer from './slices/normalTCContestPlayersSlice';
import { ludoLiveContestsReducer } from '../ludo/redux/actions/ludo-live-contests/reducer/ludo-live-contests-reducer';
import { hcGameReducer } from '../hand-cricket/reducer/hc-game-reducer';
import { hcContestsReducer } from '../hand-cricket/reducer/hc-contest-reducer';
import tourneyLeaderboardSlice from './slices/tourneyLeaderboardSlice';
import { Reducer } from '@reduxjs/toolkit';
import { nTCStaticDataReducer } from '../normal-tc/normal-tc-redux/reducers/staticDataReducer';
import { nTCLiveGameReducer } from '../normal-tc/normal-tc-redux/reducers/liveGameDataReducer/live-game-reducer';
import { normalTCAllContestsReducer } from '../redux/actions/normal-tc/normal-tc-all-contests/reducer/normal-tc-all-contests-reducer';
const userPersistConfig = {
  key: 'user',
  storage: AsyncStorage,
};

const developerOptionsPersistConfig = {
  key: 'developerOptions',
  storage: AsyncStorage,
  blacklist: ['networkCalls'],
};

const userRegisterPersistConfig = {
  key: 'userRegisterPersistConfig',
  storage: AsyncStorage,
};

const aiPersistConfig = {
  key: 'ai',
  storage: AsyncStorage,
  whitelist: ['localMessageChunks', 'agents', 'conversations'],
};

const abExpPersistConfig = {
  key: 'abExp',
  storage: AsyncStorage,
  whitelist: ['tabsConfig'],
};

const astroPersistConfig = {
  key: 'astro',
  storage: AsyncStorage,
  whitelist: ['astrologers'],
}

// Create persisted reducers
const persistedUserReducer = persistReducer(userPersistConfig, userSlice);
const persistedDeveloperOptionsReducer = persistReducer(developerOptionsPersistConfig, developerOptionsSlice);
const persistedUserRegister = persistReducer(userRegisterPersistConfig, userRegisterSlice);
const persistedAiReducer = persistReducer(aiPersistConfig, aiReducer);
const persistAbExpConfig = persistReducer(abExpPersistConfig, abExpConfigSlice)
const persistAstro = persistReducer(astroPersistConfig, astroSlice)

export const store = configureStore({
  reducer: {
    userSignup: userSignupSlice,
    userRegister: persistedUserRegister,
    user: persistedUserReducer,
    developerOptions: persistedDeveloperOptionsReducer,
    appConfig: appConfigSlice,
    commonConfig: commonConfigSlice,
    // Ludo Slices 
    ludo: ludoSlice.reducer,
    ludoLiveGame: ludoLiveGameReducer,
    emojis: emojiSlice.reducer,
    clAllContests: clAllContestsReducer,
    clMyContests: clMyContestsReducer,
    ludoLiveContests: ludoLiveContestsReducer,
    // Wallet Slice
    wallet: walletSlice,
    // Normal TC Match Making
    normalTCMatchMakingData: normalTCMatchMakingReducer,
    // Normal TC Contest Players
    normalTCPlayerCardsData: normalTCContestPlayersReducer,
    // AI Slice
    ai: persistedAiReducer,
    // HandCricket
    hcGameReducer: hcGameReducer as Reducer<any, any>,
    hcContestReducer: hcContestsReducer as Reducer<any, any>,
    // Normal Trump Cards
    nTCStaticDataReducer: nTCStaticDataReducer as Reducer<any, any>,
    nTCLiveGameReducer: nTCLiveGameReducer as Reducer<any, any>,
    // Normal TC All Contests
    normaTCAllContests: normalTCAllContestsReducer as Reducer<any, any>,
    // Tourney Leaderboard
    tourneyLeaderboard: tourneyLeaderboardSlice,
    remoteConfig: remoteConfigSlice,
    stories: storiesSlice,
    addCash: addCashSlice,
    abExp: persistAbExpConfig,
    astro: persistAstro
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE', 'developerOptions/setNetwork'],
        ignoredPaths: [
          'developerOptions.networkCalls',
          // Skip heavy chat trees to reduce dev-time overhead
          'ai.messagesByConversation',
          'ai.pendingRepliesByConversation',
          // Ignore persisted local message chunks from serialization check
          'ai.localMessageChunks',
        ],
        warnAfter: 64, // ms; raise threshold to avoid noisy warnings in dev
      },
    }),
});

// Create persistor
export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Default export for backward compatibility
export default store;
