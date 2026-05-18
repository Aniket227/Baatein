// import {
//     DrawerActions,
//     StackActions,
//     useIsFocused,
//     useNavigation,
//   } from '@react-navigation/core';
//   import React, { createRef, useEffect, useMemo, useRef, useState } from 'react';
//   import {
//     BackHandler,
//     Image,
//     ImageBackground,
//     Text,
//     TextStyle,
//     TouchableOpacity,
//     View,
//     ViewStyle
//   } from 'react-native';
//   import Config from 'react-native-config';
  
//   import isEmpty from 'lodash/isEmpty';
//   import { useTranslation } from 'react-i18next';
//   import Carousel from 'react-native-snap-carousel';
//   import { useDispatch, useSelector } from 'react-redux';
// //   import { Shimmer } from '../../../components/common/native/shimmer';
//   import { FantasyHeaderRef } from '../../../components/componentRefs';
//   import { APP_TYPE, HIT_SLOP } from '../../components/constants/Constants';
//   import { ImageConstants } from '../../constants/image-constants';
//   import MatchTimer from '../../nativeComponents/common/match-timer';
//   import { ROUTE_NAMES } from '../../navigation/constants';
//   import { fetchWalletBalance } from '../../store/slices';
//   import { RootState } from '../../store';
//   import {
//     CLICK_EVENT,
//     EVENT_KEY,
//     NAVIGATION_SCREEN_CONTENT_NAME,
//     NAVIGATION_SCREEN_WIDGET_NAME,
//     SIDE_MENU_PAGE_NAME,
//     SIDE_MENU_VISITED,
//     buyStarsLogService,
//   } from "../../services/analyticsService"
//   import { SubsBannerList } from '../../../subscription/components/subs-banner-list';
//   import { checkIsSuspiciousUser, isProberApp } from '../../utils/common';
//   import styles from './fantasy-header-styles';
// //   import GamesCarousel from './games-carousel';
// import { Shimmer } from '../../components/common/native/shimmer';
// import { AppType } from '../../types/gameTypes';
  
//   //Interface for Fantasy Header Component
//   interface IFantasyHeader {
//     comingFrom?: string;
//     headerTitleStyle?: TextStyle;
//     isFromWallet?: boolean;
//     isLoading?: boolean;
//     onBackButtonPress?: () => boolean | void;
//     showBackButton?: boolean;
//     subTitle?: string;
//     matchDateTime?: string;
//     title?: string;
//     isBackButtonDisabled?: boolean;
//     showHeaderImage?: boolean;
//     customHeaderContainerStyle?: ViewStyle;
//     onCountdownFinished?: Function;
//     fromYN?: boolean;
//     onGameIconPress?: Function;
//     showGamesCarousel?: boolean;
//     popNavigationStackOnBackPress?: boolean;
//     showSubsBanner?: boolean;
//   }
  
//   //Renders Fantasy Header Component
//   const FantasyHeaderComp: React.FC<IFantasyHeader> = (props: IFantasyHeader) => {
//     const { t } = useTranslation();
//     const navigation = useNavigation();
//     const dispatch = useDispatch();
//     const walletBalances = useSelector(
//       (state: RootState) => state.wallet.walletBalances,
//     );
//     const walletBalanceFetched = useSelector(
//       (state: RootState) => state.wallet.walletBalanceFetched,
//     );
//     const suspiciousUser = useSelector(
//       (state: RootState) => state.user.suspiciousUser,
//     );
//     const banners = useSelector((state: RootState) => state.homeBanner.subsLobbyBanners);
//     const subsLobbySubscribedBanners = useSelector((state: RootState) => state.homeBanner.subsLobbySubscribedBanners);
//     const userSubscriptionPlan = useSelector((state: RootState) => state.subscription.userSubscriptionPlan);
//     const carouselRef = useRef<Carousel<any>>();
  
//     const focused = useIsFocused();
//     const migrationUrlPSLudo = useSelector((state: RootState) => state.remoteConfig.migrationUrlPSLudo);
//     const showBackButton =
//       props.showBackButton === undefined ? true : props.showBackButton;
//     const { popNavigationStackOnBackPress = false } = props;
  
//     /**
//      * This function handles back button click
//      */
//     const onGoBack = () => {
//       if (props.onBackButtonPress) {
//         const breakFlow: any = props.onBackButtonPress();
//         if (breakFlow) {
//           return;
//         }
//       }
//       if (navigation.canGoBack()) {
//         if (popNavigationStackOnBackPress) {
//           navigation.dispatch(StackActions.pop(1));
//         } else {
//           navigation.goBack();
//         }
//       } else {
//         let screen;
//         if (Config.APP_TYPE === APP_TYPE.TRADE) {
//           screen = 'buyPlayers';
//         } else {
//           screen = ROUTE_NAMES.ALL_GAMES_SCREEN;
//         }
//         const nProps = {
//           screen: ROUTE_NAMES.TAB_NAVIGATOR,
//           params: {
//             screen: screen,
//             params: {
//               paramIndex: 0,
//             },
//           },
//         };
//         if (popNavigationStackOnBackPress) {
//           navigation.dispatch(
//             StackActions.replace(ROUTE_NAMES.DRAWER_NAVIGATOR, nProps),
//           );
//         } else {
//           navigation.navigate(ROUTE_NAMES.DRAWER_NAVIGATOR, nProps);
//         }
//       }
//     };
  
//     const [timerVisible, hideTimer] = useState(true);
//     /**
//      * This function navigate the user to account balance screen
//      */
//     const handleWalletClick = () => {
//       if (Config.APP_TYPE === AppType.LUDO || Config.APP_TYPE === AppType.PROBER) {
//         navigation.navigate(ROUTE_NAMES.ACCOUNT_BALANCE_SCREEN);
//         return;
//       }
//       if (checkIsSuspiciousUser(dispatch, suspiciousUser)) {
//         return;
//       }
//       // When a user clicks on add cash on right hand tab
//       buyStarsLogService(CLICK_EVENT, {
//         [EVENT_KEY.WIDGET_NAME_KEY]:
//           NAVIGATION_SCREEN_WIDGET_NAME.TOP_NAVIGATION_BAR,
//         [EVENT_KEY.CONTENT_NAME_KEY]:
//           NAVIGATION_SCREEN_CONTENT_NAME.ADD_CASH_BUTTON,
//       });
//       const navigateTo =
//         Config.APP_TYPE === APP_TYPE.TRADE
//           ? ROUTE_NAMES.WALLET_NAVIGATOR
//           : ROUTE_NAMES.ADD_FUNDS_SCREEN;
//       const params =
//         Config.APP_TYPE === APP_TYPE.TRADE ? {} : { isFromDrawer: true };
//       navigation.navigate(navigateTo, params);
//     };
  
//     const handleMenuClick = () => {
//       // When a user Click on the Profile tab
//       buyStarsLogService(SIDE_MENU_VISITED, {
//         [EVENT_KEY.PAGE_NAME_KEY]: SIDE_MENU_PAGE_NAME,
//         [EVENT_KEY.PAGE_TYPE_KEY]: SIDE_MENU_PAGE_NAME,
//       });
//       navigation.dispatch(DrawerActions.toggleDrawer());
//     };
  
//     const onCountdownDone = () => {
//       if (props.fromYN) {
//         hideTimer(false);
//       }
//       if (props.onCountdownFinished) {
//         props.onCountdownFinished();
//       }
//     };
  
//     const getBuystarsIcon = useMemo(() => {
//       if (Config.APP_TYPE === AppType.LUDO) {
//         return ImageConstants.LUDO_HEADER_BUYSTARS_ICON;
//       }
//       if (Config.APP_TYPE === AppType.PROBER) {
//         return ImageConstants.PROBER_LOGO;
//       }
//       if (isEmpty(userSubscriptionPlan)) {
//         return ImageConstants.FANTASY_HEADER_BUYSTARS_ICON;
//       }
//       if (userSubscriptionPlan.name.toLowerCase().includes('gold')) {
//         return ImageConstants.FANTASY_HEADER_BUYSTARS_GOLD;
//       }
//       if (userSubscriptionPlan.name.toLowerCase().includes('silver')) {
//         return ImageConstants.FANTASY_HEADER_BUYSTARS_SILVER;
//       }
//       return ImageConstants.FANTASY_HEADER_BUYSTARS_BRONZE;
//     }, [userSubscriptionPlan]);
  
//     /**
//      * This Function used to shows header left side of UI showing match details or app logo
//      * @returns React.ReactNode
//      */
//     const renderHeaderLeftView = () => {
//       return showBackButton ? (
//         <TouchableOpacity
//           hitSlop={HIT_SLOP.hitSlopTwenty}
//           onPress={onGoBack}
//           disabled={props.isBackButtonDisabled}>
//           <Image
//             source={ImageConstants.FANTASY_BACK_ICON}
//             style={styles.backButtonStyle}
//           />
//         </TouchableOpacity>
//       ) : (
//         <>
//           <TouchableOpacity
//             hitSlop={HIT_SLOP.hitSlopTwenty}
//             onPress={handleMenuClick}>
//             <Image
//               source={ImageConstants.MORE_ICON}
//               resizeMode={'contain'}
//               style={styles.menuIconStyle}
//             />
//           </TouchableOpacity>
//           <Image
//             style={Config.APP_TYPE === AppType.LUDO ? styles.buyStarsIconStyleLudo : isProberApp() ? styles.proberLogoStyle : styles.buyStarsIconStyle}
//             source={getBuystarsIcon}
//           />
//         </>
//       );
//     };
  
//     /**
//      * This Function used to determine what we have show on right side of header (wallet or match status)
//      * @returns React.ReactNode
//      */
//     const renderWalletDetails = useMemo(() => {
//       const cash =
//         walletBalances.deposit +
//         walletBalances.withdrawal +
//         walletBalances.bonusWallet.depositBonus.amount || 0;
//       const cashInt = parseInt(cash.toString());
//       const bonus = walletBalances.bonusWallet.cashBonus.amount || 0;
//       const bonusInt = parseInt(bonus.toString());
  
//       return (
//         <View style={styles.walletParentContainer}>
//           <TouchableOpacity onPress={handleWalletClick}>
//             <View style={styles.walletContainer}>
//               <View style={styles.flexColumn}>
//                 <Text style={styles.walletHeader}>{t('cash_plus_bonus')}</Text>
//                 <Text style={styles.walletValueTextStyle}>
//                   ₹{cashInt} + ₹{bonusInt}
//                 </Text>
//               </View>
//               <Image
//                 source={ImageConstants.WALLET_ICON_HEADER}
//                 style={styles.walletIconStyle}
//               />
//             </View>
//           </TouchableOpacity>
//         </View>
//       );
//     }, [walletBalances, t]);
  
//     /**
  
//      * This Function used to shows header right side of UI whether to show wallet info or not
//      * @returns React.ReactNode
//      */
//     const renderHeaderRightView = () => {
//       return props.isFromWallet ? (
//         <View style={styles.walletIconHeightStyle} />
//       ) : (
//         renderWalletDetails
//       );
//     };
  
//     /**
//      * This function is used to determine, we have to show header title text or component which comes from props
//      * @returns React.ReactNode
//      */
//     const renderHeaderTitle = () => {
//       if (props.isLoading) {
//         return (
//           <View style={styles.titleContainerStyle}>
//             <Shimmer style={[styles.shimmerStyle, styles.marginShimmerStyle]} />
//             <Shimmer style={styles.shimmerStyle} />
//           </View>
//         );
//       }
  
//       return (
//         <View style={styles.titleContainerStyle}>
//           <Text
//             style={[
//               props.subTitle || props.matchDateTime
//                 ? styles.titleTextStyle
//                 : styles.onlyTitleTextStyle,
//               props.headerTitleStyle,
//             ]}>
//             {props.title}
//           </Text>
//           {props.subTitle && timerVisible ? (
//             <Text style={styles.subTitleTextStyle}>{props.subTitle}</Text>
//           ) : props.matchDateTime && timerVisible ? (
//             <MatchTimer
//               onCountdownDone={onCountdownDone}
//               matchDateTime={props.matchDateTime}
//               style={styles.matchTimeStyle}
//               nativeStyle={styles.matchTimeNativeStyle}
//               isHeader={true}
//             />
//           ) : null}
//         </View>
//       );
//     };
  
//     const headerRef = createRef();
  
//     /**
//      * This function fetches the wallet balance
//      */
//     useEffect(() => {
//       if (!props.isFromWallet && focused && !walletBalanceFetched) {
//         dispatch(fetchWalletBalance());
//       }
//     }, [focused]);
  
//     useEffect(() => {
//       if (headerRef.current) {
//         FantasyHeaderRef.current = headerRef.current;
//       }
//     }, [headerRef.current]);
  
//     useEffect(() => {
//       if (popNavigationStackOnBackPress) {
//         BackHandler.addEventListener('hardwareBackPress', () => {
//           onGoBack();
//           return true;
//         });
//       }
  
//       return () => {
//         if (popNavigationStackOnBackPress) {
//           BackHandler.removeEventListener('hardwareBackPress', () => {
//             return false;
//           });
//         }
//       };
//     }, []);
  
//     const renderSubsBanner = useMemo(() => {
//       if (!props.showSubsBanner) {
//         return null;
//       }
//       if (isEmpty(userSubscriptionPlan) && isEmpty(banners)) {
//         return null;
//       }
//       if (!isEmpty(userSubscriptionPlan) && isEmpty(subsLobbySubscribedBanners)) {
//         return null;
//       }
//       if (isEmpty(userSubscriptionPlan)) {
//         return isEmpty(banners) ? null : <SubsBannerList banners={banners} carouselRef={carouselRef} />;
//       }
//       return isEmpty(subsLobbySubscribedBanners) ? null : <SubsBannerList banners={subsLobbySubscribedBanners} carouselRef={carouselRef} />;
//     }, [banners, props.showSubsBanner, subsLobbySubscribedBanners, userSubscriptionPlan]);
  
//     return (
//       <ImageBackground
//         imageRef={headerRef}
//         source={ImageConstants.FANTASY_HEADER_BACKGROUND}
//         style={[
//           styles.containerStyle,
//           props.showGamesCarousel
//             ? styles.paddingBottomZero
//             : styles.containerStyle,
//         ]}>
//         <View
//           style={[
//             styles.contentContainerStyle,
//             props.customHeaderContainerStyle
//               ? props.customHeaderContainerStyle
//               : styles.emptyStyle,
//           ]}>
//           <View
//             style={
//               showBackButton
//                 ? styles.subContainerStyle
//                 : [styles.subContainerStyle, styles.containerWithIconStyle]
//             }>
//             {renderHeaderLeftView()}
//             {showBackButton ? renderHeaderTitle() : null}
//             {renderHeaderRightView()}
//           </View>
//           {renderSubsBanner}
//           {props.showGamesCarousel ? <GamesCarousel /> : null}
//         </View>
//       </ImageBackground>
//     );
//   };
  
//   const FantasyHeader = React.memo(FantasyHeaderComp);
//   export default FantasyHeader;
  