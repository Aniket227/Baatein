// Export types for contests
export type {
  UserStreak,
  DiscountOfferDetails,
  OfferList,
  OfferDetails,
} from '../../../types/hcTypes';

export { PayoutType } from '../../../types/hcTypes';

// BannerDiscoveryResult type based on usage in the codebase
export interface BannerDiscoveryResult {
  bannerDetails: {
    imageUrl: string;
    [key: string]: any;
  };
  [key: string]: any;
}

