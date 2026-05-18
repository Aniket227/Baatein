import { PayoutType } from "./walletTypes";

export interface INormalTCContestFormat {
    contestFormatId: number;
    name: string;
    image: string;
    priority: number;
    description: string;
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

  export interface TournamentEntryDetails {
    dateCreated: string;
    id: number;
    isEntryRefunded: boolean;
    name: string;
    rank: number;
    refundScoreThreshold: number;
    thresholdRefundAmount: number;
    totalScore: number;
    winnings: number;
  }

  export interface TournamentEntry {
    entriesLeft: number;
    entriesLeftToday: number;
    points: number;
    teamRank: number;
    tournamentEntryDetails: TournamentEntryDetails;
    wickets: number;
    winnings: number;
  }