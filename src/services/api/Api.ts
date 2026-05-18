import { HCAllContestsResponse } from '../../hand-cricket/action/hc-contest-action-types';
import { IHCMyContestsResponse } from '../../hand-cricket/action/hc-my-contest-action-types';
import { JoinRequest, JoinResponse, LudoJoinRequest, LudoJoinResponse } from '../../ludo/redux/actions/ludo-contests/action/cl-all-contests-action-types';
import { LudoLiveAllContestsResponseData, LudoLiveJoinRequestPayload, LudoLiveJoinResponse, UpdateLiveGameRequestPayload, UpdateLiveGameRequestResponse } from '../../ludo/redux/actions/ludo-live-contests/action/ludo-live-contests-action-types';
import { INormalTCAllContestsResponse } from '../../redux/actions/normal-tc/normal-tc-all-contests/action/normal-tc-all-contests-action-types';
import { ConfigDataItemResult, IBottomNavigationResult } from '../../store/slices/commonConfigSlice';
import { ABExpConfigResponse, TabsABExpConfigResponse } from '../../types/abExpTypes';
import { addCashResponse, addCashStatusResponse, addCashWallet, createDepositResponse, recentTransactionResponse } from '../../types/addCashTypes';
import { AgentsResponse, AgentsResponseV2, ConversationsResponse, CreateConversationRequest, CreateConversationResponse, MessageRequest, MessagesResponse, ReplyResponse } from '../../types/aiTypes';
import { AstrologersResponse, CreateKundliReq, CreateKundliResponse, KundliResponse, LocationSuggestionsResponse, UpdateKundliReq, UpdateKundliResponse } from '../../types/astroTypes';
import { RefreshTokenResult, userGoogleRegister, UserRegisterResult, UserSignUpResult } from '../../types/auth';
import { CommentPayload, CommmentResponse, StoriesApiResponse, StoriesResponse, UploadStoriesRequest } from '../../types/stories';
import { UpdateVoiceModeReq, UpdateVoiceModeRes, VoiceConfigResponse } from '../../types/voiceModeTypes';
import { GetAbExpConfig } from './abExp-config';
import { CreateDeposit } from './add-cash/create-deposit';
import { GetAddCashTiles } from './add-cash/get-add-cash-tiles';
import { GetAddCashStatus } from './add-cash/get-addcash-status';
import { GetAddCashWallet } from './add-cash/get-addcash-wallet';
import { GetRecentTransactions } from './add-cash/get-recent-transactions';
import { CreateKundli } from './astro/create-kundli';
import { GetAllKundlis } from './astro/get-all-kundlis';
import { GetAstrologers } from './astro/get-astrologers';
import { GetLocationSuggestions } from './astro/get-location-suggestions';
import { UpdateKundli } from './astro/update-kundli';
import { BottomTabConfig } from './bottom-tab';
import { CommentStory } from './comment-story';
import { CommonConfig } from './common-config';
import { CreateConversationId } from './create-conversationId';
import { CLGetAllContests } from './cric-ludo/cl-get-all-contests';
import { CreatorDetailsResult, GetCreatorDetails } from './cric-ludo/get-creator-details';
import { JoinLudoContest } from './cric-ludo/ludo-join-contest';
import { LudoLiveJoinContest } from './cric-ludo/ludo-live-join-contest';
import { UpdateLiveGameRequest } from './cric-ludo/update-live-game-request';
import { GetActiveChats } from './get-active-chats';
import { GetAiAgents } from './get-ai-agents';
import { GetAiAgentsV2 } from './get-ai-agents-v2';
import { GetChatsMessages } from './get-chat-messages';
import { GetOtp } from './get-otp';
import { GetRecentStories } from './get-recent-stories';
import { HCGetAllContests } from './hand-cricket/hc-get-all-contests';
import { HCGetMyContests } from './hand-cricket/hc-my-contests';
import { JoinGame } from './join-games/join-games';
import { NormalTCGetAllContests } from './normal-tc/get-all-contests';
import { RefreshToken } from './refresh-token';
import { SendMessage } from './send-message';
import { GetTabsAbExpConfig } from './tabs-ab-exp';
import { UploadStories } from './upload-stories';
import { UserGoogleRegister } from './user-google-register';
import { UserRegister } from './user-register';
import { UserSignUp } from './user-signup';
import { GetVoiceModeConfig } from './voice-mode/get-voiceMode-config';
import { UpdateVoiceMode } from './voice-mode/update-voice-mode';

// Centralized API class that wraps individual service classes
export class Api {
  private static userSignUpInstance: UserSignUp;
  private static userRegisterInstance: UserRegister;
  private static userGoogleRegisterInstance: UserGoogleRegister;
  private static refreshTokenInstance: RefreshToken;
  private static getOtpInstance: GetOtp;

  // User Signup
  static async userSignUp(
    deviceId: string,
    os: string,
    active: boolean,
    otpAutoRead: boolean,
    ipAddress: string,
    latitude: string,
    longitude: string,
    email?: string
  ): Promise<UserSignUpResult> {
    if (!this.userSignUpInstance) {
      this.userSignUpInstance = new UserSignUp();
    }
    return this.userSignUpInstance.invoke(
      deviceId,
      os,
      active,
      otpAutoRead,
      ipAddress,
      latitude,
      longitude,
      email
    );
  }

  // User Register
  static async userRegister(phoneNumber: string, email?: string, otp?: string): Promise<UserRegisterResult> {
    if (!this.userRegisterInstance) {
      this.userRegisterInstance = new UserRegister();
    }
    return this.userRegisterInstance.invoke(phoneNumber, email, otp);
  }

  static async userGoogleRegister(userObj: userGoogleRegister): Promise<UserRegisterResult> {
    if (!this.userGoogleRegisterInstance) {
      this.userGoogleRegisterInstance = new UserGoogleRegister();
    }
    return this.userGoogleRegisterInstance.invoke(userObj);
  }

  // Refresh Token
  static async refreshToken(refreshToken: string, deviceId: string): Promise<RefreshTokenResult> {
    if (!this.refreshTokenInstance) {
      this.refreshTokenInstance = new RefreshToken();
    }
    return this.refreshTokenInstance.invoke(refreshToken, deviceId);
  }

  // Get OTP
  static async getOtp(phoneNumber: string) {
    if (!this.getOtpInstance) {
      this.getOtpInstance = new GetOtp();
    }
    return this.getOtpInstance.invoke(phoneNumber);
  }

  // Get Common Configs
  static async getCommonConfigs(): Promise<ConfigDataItemResult> {
    return new CommonConfig().invoke();
  }

  // Get Bottom Navigation Tabs
  static async getBottomNavigationTabs(): Promise<IBottomNavigationResult> {
    return new BottomTabConfig().invoke();
  }

  // Live ludo api
  static async getLudoLiveAllContests(formatId: number = 0, version: string): Promise<LudoLiveAllContestsResponseData> {
    const response = await new CLGetAllContests().invoke(formatId, version);
    return {
      ...response,
      ludoLiveVersion: version
    };
  }

  static async joinLudoLiveContest(contestDetails: LudoLiveJoinRequestPayload): Promise<LudoLiveJoinResponse> {
    return new LudoLiveJoinContest().invoke(contestDetails);
  }

  static updateLiveGameRequest(requestId: string, payload: UpdateLiveGameRequestPayload): Promise<UpdateLiveGameRequestResponse> {
    return new UpdateLiveGameRequest().invoke(requestId, payload);
  }

  static async getCreatorDetails(): Promise<CreatorDetailsResult> {
    return new GetCreatorDetails().invoke();
  }

  static async getAiAgentsProfile(): Promise<AgentsResponse> {
    return new GetAiAgents().invoke(false);
  }

  static async getExpertAiAgentsProfile(): Promise<AgentsResponse> {
    return new GetAiAgents().invoke(true);
  }

  static async getActiveChats(userID: string): Promise<ConversationsResponse> {
    return new GetActiveChats().invoke(userID);
  }

  static async getChatsMessages(conversationId: string, limit: number, offset: number | null): Promise<MessagesResponse> {
    return new GetChatsMessages().invoke(conversationId, limit, offset);
  }

  static async sendMessage(payload: MessageRequest): Promise<ReplyResponse> {
    return new SendMessage().invoke(payload);
  }

  static async createConversationId(payload: CreateConversationRequest): Promise<{ data: CreateConversationResponse }> {
    return new CreateConversationId().invoke(payload);
  }

  // hand-cricket
  static async getHCAllContests(): Promise<HCAllContestsResponse> {
    return new HCGetAllContests().invoke();
  }

  static async joinHCContest(contestDetails: JoinRequest): Promise<JoinResponse> {
    return new JoinGame().invoke(contestDetails);
  }

  static async getHCMyContests(pageNumber: number): Promise<IHCMyContestsResponse> {
    return new HCGetMyContests().invoke(pageNumber);
  }

  // Stat clash
  static async joinSCContest(contestDetails: JoinRequest): Promise<JoinResponse> {
    return new JoinGame().invoke(contestDetails);
  }

  // Normal TC
  static async getNormalTCAllContests(formatId: number = 0): Promise<INormalTCAllContestsResponse> {
    return new NormalTCGetAllContests().invoke(formatId);
  }

  // Ludo 
  static async JoinLudoContest(contestDetails: LudoJoinRequest): Promise<LudoJoinResponse> {
    return new JoinLudoContest().invoke(contestDetails);
  }
  static async getAiAgentsProfileV2(isNewUser?: boolean): Promise<AgentsResponseV2> {
    return new GetAiAgentsV2().invoke(false, isNewUser);
  } 

  // Recent Stories 
  static async getRecentStories(user_id: string): Promise<StoriesApiResponse> {
    return new GetRecentStories().invoke(user_id);
  }
  static async commentStory(story_id: string, payload: CommentPayload): Promise<CommmentResponse> {
    return new CommentStory().invoke(story_id, payload);
  }
  static async uploadStories(payload: UploadStoriesRequest): Promise<StoriesResponse> {
    return new UploadStories().invoke(payload);
  }

  // AddCash
  static async getAddCashTiles(user_id: string): Promise<addCashResponse> {
    return new GetAddCashTiles().invoke(user_id);
  }
  static async createDeposite(tileId: string, amount: number): Promise<createDepositResponse> {
    return new CreateDeposit().invoke(amount, tileId);
  }
  static async getAddCashStatus(txn_id: number): Promise<addCashStatusResponse> {
    return new GetAddCashStatus().invoke(txn_id);
  }
  static async getAddCashWallet(): Promise<addCashWallet> {
    return new GetAddCashWallet().invoke();
  }
  static async getRecentTransactions(offset:number,limit: number): Promise<recentTransactionResponse> {
    return new GetRecentTransactions().invoke(offset,limit);
  }

  // VoiceMode
  static async getVoiceModeConfig(conversationId: string): Promise<VoiceConfigResponse> {
    return new GetVoiceModeConfig().invoke(conversationId);
  }
  static async updateVoiceMode(updateModeReq: UpdateVoiceModeReq): Promise<UpdateVoiceModeRes> {
    return new UpdateVoiceMode().invoke(updateModeReq);
  }

  // AB Experiment
  static async getAbExpConfig(): Promise<ABExpConfigResponse> {
    return new GetAbExpConfig().invoke();
  }

  static async getTabsAbExpConfig(): Promise<TabsABExpConfigResponse> {
    return new GetTabsAbExpConfig().invoke();
  }

  // Astro
  static async getLocationSuggestions(query: string): Promise<LocationSuggestionsResponse> {
    return new GetLocationSuggestions().invoke(query);
  }

  static async getAstrologers(expertCategory: string): Promise<AstrologersResponse> {
    return new GetAstrologers().invoke(expertCategory);
  }

  static async getKundlis(userId: string): Promise<KundliResponse> {
    return new GetAllKundlis().invoke(userId);
  }

  static async createKundli(kundliReq: CreateKundliReq): Promise<CreateKundliResponse> {
    return new CreateKundli().invoke(kundliReq);
  }

  static async updateKundli(kundliId: string ,userId: string, kundliReq: UpdateKundliReq): Promise<UpdateKundliResponse> {
    return new UpdateKundli().invoke(kundliId, userId, kundliReq);
  }
}
