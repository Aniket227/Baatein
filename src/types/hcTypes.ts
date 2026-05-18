export type UserStreak = {
  previousOfferOffset: number;
  currentOfferOffset: number;
  nextOfferOffset: number;
  nextOfferAmount: number;
  triggerDetails: any;
}

export enum PayoutType {
  CASHBACK = 'CASHBACK', DISCOUNT = 'DISCOUNT', PLAYERCARD = 'PLAYERCARD', BONUS = 'BONUS', NA = 'NA', EXPIRABLE_GAME_BONUS = 'EXPIRABLE_GAME_BONUS', AUDIENCE = 'AUDIENCE', QUANTITY = 'QUANTITY',
}

export type OfferDetails = {
  offerId: number;
  groupOfferId: any;
  streakOfferId: any;
  splitId: any;
  offerAmount: number;
  minOrderAmount: number;
  isPercentageOffer: boolean;
  showCutPrice: boolean;
  payoutType?: PayoutType
  journeyId?: string | null;
  offerThreshold: number;
  applicability: number;
  applicabilityLeft: number;
}

export type DiscountOfferDetails = {
  triggerDetails: any;
  campaignGroupOfferDetails: any;
  bannerDetails: any;
  offerCommunication: any;
  priority: any;
  isTargeted: any;
  offerDetails: OfferDetails;
}

export type OfferList = {
  orderType: string;
  discountOfferDetails: DiscountOfferDetails[];
  streakOfferIds: any[];
  cashbackOfferIds: any[];
  // discoveryDetails: BannerDiscoveryResult[];
  journeyOfferDetails: DiscountOfferDetails[][];
  userCurrentStreaks?: UserStreak;
  multiplierOfferDetails?: DiscountOfferDetails[];
  parentUserId?: string;
}

export interface INormalTCContest {
  contestId: number;
  marketingText: string;
  entryFee: number;
  tcContestCategoryId: number;
  playerDeckVersionId: string;
  size: number;
  prizePoolPerUser: number;
  totalRounds: number;
  contestFormatId: number;
  multiplier: number;
  onlinePlayers: number;
  minPlayingFee: number;
  priorityOrder: number;
  tieBreakerRound: string;
  pointsPerQuestion: number;
  noOfFreeContestAvailable: number;
  isScoreMultiplierContest: boolean;
  bonusPercentage: number;
  subscriptionBonusPercentage: number;
  waitTime: number;
  captainTimer: number;
  discountQuantity?: number;
  offerList?: any;
  contestBanner?: string;
  userStreak?: UserStreak;
  totalTournamentSpots: number;
  tournamentSpotsAvailable: number;
  totalUserEntries: number;
  totalUserEntriesAvailable: number;
  totalGamesPerEntry: number;
  isTournament: boolean;
  gamesLeft: number;
  tournamentStartTime: number;
  tournamentEndTime: number;
  graceTime: number;
  tournamentEntryActive: boolean;
  tournamentPrizePool: number;
  firstPrize: number;
  tournamentRewardStructure: string;
  tournamentTnC: string;
  tournamentInstanceId: string | number;
  userJoined: boolean;
  marketingBonusPercentage: number;
  isTimed: boolean;
  timerModSecond: number;
  winnerPercentage: number;
  visualAidConfig?: {
    timedContestRedThreshold?: number;
    contestTypeIcon?: string;
  };
  thresholdRefundAmount?: number;
  refundScoreThreshold?: number;
}