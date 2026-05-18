import { JuspayWalletDepositTokenResult, KYCStatusResult, KycVerificationResult, KycVerificationToken, ManageBeneficiaryRequest, ManageBeneficiaryResult, RecentTransactionResult, TransactionOrderDetailResult, ValidPaymentOptionResult, WalletBalanceResult, WalletConfigResult, WalletDepositFundsData, WithdrawMoneyFromWalletResult, WithdrawToDepositPayload } from "../types/walletTypes";
import { FetchKycVerification } from "./api/fetch-kyc-verification";
import { GetJuspayOrderStatus } from "./api/get-juspay-order-status";
import { FetchJuspayWalletDepositToken } from './api/fetch-juspay-wallet-deposit-token.ts';
import { GetTransactionStatus } from "./api/get-transaction-status";
import { GetValidPaymentOption } from "./api/get-valid-payment-options";
import { GetWalletBalance } from "./api/get-wallet-balance";
import { GetWalletConfig } from "./api/get-wallet-config";
import { ManageBeneficiary } from "./api/manage-beneficiary";
import { PostWithdrawToDeposit } from "./api/post-withdraw-to-deposit";
import { TransactionDetailsOrderId } from "./api/transaction-details-order-id";
import { WithdrawMoneyFromWallet } from "./api/withdraw-money-from-wallet";
import { GetKYCStatusV2 } from "./api/get-kyc-status-v2";
import { GetKYCStatus } from "./api/get-kyc-status";
import { GetRecentTransaction } from "./api/get-recent-transaction";
import { UserSignUp } from "./api/user-signup.ts";
import { UserRegister } from "./api/user-register.ts";
import { RefreshToken } from "./api/refresh-token.ts";
import { GetOtp } from "./api/get-otp.ts";
import { RefreshTokenResult, UserRegisterResult, UserSignUpResult } from "../types/auth.ts";
import { ConfigDataItemResult, IBottomNavigationResult } from "../store/slices/commonConfigSlice.ts";
import { CommonConfig } from "./api/common-config.ts";
import { BottomTabConfig } from "./api/bottom-tab.ts";
import { LudoLiveAllContestsResponseData, LudoLiveJoinRequestPayload, LudoLiveJoinResponse, UpdateLiveGameRequestPayload, UpdateLiveGameRequestResponse } from "../ludo/redux/actions/ludo-live-contests/action/ludo-live-contests-action-types.ts";
import { CLGetAllContests } from "./api/cric-ludo/cl-get-all-contests.ts";
import { LudoLiveJoinContest } from "./api/cric-ludo/ludo-live-join-contest.ts";
import { UpdateLiveGameRequest } from "./api/cric-ludo/update-live-game-request.ts";
import { CreatorDetailsResult, GetCreatorDetails } from "./api/cric-ludo/get-creator-details.ts";
import { JoinNormalTCContest } from "./api/normal-tc/join-contest.ts";
import {  NormalTCGetPlayersForContest } from "./api/normal-tc/get-players.ts";
import { INormalTCJoinRequestPayload, INormalTCJoinResponse, INormalTCGetPlayersAPIResponse } from "../normal-tc/types/normalTCMatchMakingTypes.ts";

export class Api {
    private static userSignUpInstance: UserSignUp;
    private static userRegisterInstance: UserRegister;
    private static refreshTokenInstance: RefreshToken;
    private static getOtpInstance: GetOtp;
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

    static async joinContestNormalTC(payload: INormalTCJoinRequestPayload): Promise<INormalTCJoinResponse> {
      return new JoinNormalTCContest().invoke(payload);
    }

    static async getNormalTCPlayersForContest(contestId: number): Promise<INormalTCGetPlayersAPIResponse> {
      return new NormalTCGetPlayersForContest().invoke(contestId);
    }

    static async getWalletConfig(): Promise<WalletConfigResult> {
        return new GetWalletConfig().invoke();
    }

    static async getWalletBalance(): Promise<WalletBalanceResult> {
        return new GetWalletBalance().invoke();
    }

    static async getRecentTransaction(
        offset: number,
        limit: number,
    ): Promise<RecentTransactionResult> {
        return new GetRecentTransaction().invoke(offset, limit);
    }

    static async getKYCStatus(): Promise<KYCStatusResult> {
        return new GetKYCStatus().invoke();
    }

    static async getKYCStatusV2(): Promise<KYCStatusResult> {
        return new GetKYCStatusV2().invoke();
    }

    static async fetchJuspayWalletDepositToken(
        payload: WalletDepositFundsData,
    ): Promise<JuspayWalletDepositTokenResult> {
        return new FetchJuspayWalletDepositToken().invoke(payload);
    }

    static async getJuspayOrderStatus(
        transactionId: number,
    ): Promise<TransactionOrderDetailResult> {
        return new GetJuspayOrderStatus().invoke(transactionId);
    }

    static async getTransactionDetailsByTransactionId(
        transactionId: number,
    ): Promise<TransactionOrderDetailResult> {
        return new TransactionDetailsOrderId().invoke(transactionId);
    }

    static async getValidPaymentOption(): Promise<ValidPaymentOptionResult> {
        return new GetValidPaymentOption().invoke();
    }

    static async postWithdrawToDesposit(
        payload: WithdrawToDepositPayload,
    ): Promise<WalletConfigResult> {
        return new PostWithdrawToDeposit().invoke(payload);
    }

    static async withdrawMoneyFromWallet(
        amount: number,
        transferMode: string,
    ): Promise<WithdrawMoneyFromWalletResult> {
        return new WithdrawMoneyFromWallet().invoke(amount, transferMode);
    }

    static async manageBeneficiary(
        request: ManageBeneficiaryRequest,
    ): Promise<ManageBeneficiaryResult> {
        return new ManageBeneficiary().invoke(request);
    }

    static async fetchTransactionStatus(
        transctionId: number,
    ): Promise<WithdrawMoneyFromWalletResult> {
        return new GetTransactionStatus().invoke(transctionId);
    }

    static async fetchKycVerification(
        payload: KycVerificationToken,
    ): Promise<KycVerificationResult> {
        return new FetchKycVerification().invoke(payload);
    }
}