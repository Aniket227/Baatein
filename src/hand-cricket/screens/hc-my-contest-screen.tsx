import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import isEmpty from 'lodash/isEmpty';
import React, { useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { BuyStarsSectionList } from '../../components/common/buy-stars-sectionlist';
import { ListEmptyComponent } from '../../components/common/list-empty-component';
import { TC_VERSION, WINDOW_HEIGHT } from '../../components/constants/Constants';
import { ImageConstants } from '../../constants/image-constants';
import { fetchHCMyContests } from '../action/hc-my-contest-action';
import { RootState, useAppDispatch } from '../../store';
import { AppColors } from '../../theme/colors';
import { FONT_WEIGHT } from '../../theme/typography';
import { HCMyContestCard } from '../components/hc-my-contest-card';
import LinearGradient from 'react-native-linear-gradient';
import { TourneyMyContestCard } from '../../components/non-seasonal-tourney/tourney-my-contest-card';
dayjs.extend(customParseFormat);

export const HCMyContestsScreen: React.FC<{}> = () => {
  const dispatch = useAppDispatch();
  const { t } = useTranslation();
  const myContests = useSelector((state: RootState) => state.hcMyContestReducer.myContests);
  const pageNumber = useSelector((state: RootState) => state.hcMyContestReducer.pageNumber);
  const totalSize = useSelector((state: RootState) => state.hcMyContestReducer.totalSize);

  useEffect(() => {
    if (isEmpty(myContests)) {
      dispatch(fetchHCMyContests(0, false));
    }
  }, []);

  const handlePullToRefresh = () => {
    dispatch(fetchHCMyContests(0, true));
  }

  const renderListEmptyComponent = () => {
    return (
      <ListEmptyComponent
        height={WINDOW_HEIGHT * 0.6}
        message={t('choose_contest_trump_card')}
        title={t('no_contests_joined')}
        emptyComponentImage={ImageConstants.EMPTY_STATE_IMAGE}
        customImageStyle={styles.customImageStyle}
        titleTextFontSize={21}
        messageStyle={styles.messageStyle}
      />
    );
  }

  const renderItem = useCallback(({ item, index }: { item: any; index: number }) => {
    return (
      <View>
        {
          item.tournamentDetails === null
            ? <HCMyContestCard contest={item} />
            : <TourneyMyContestCard contest={item} tcVeriosn={TC_VERSION.HC} />}
      </View>
    );
  }, []);

  const renderSectionHeader = useCallback((sectionData: { section: { section: string; data: Array<any> } }) => {
    const { section } = sectionData.section
    return <Text style={styles.categorySectionHeader}>{section}</Text>;
  }, []);

  const handleOnEndReached = ({ distanceFromEnd }: { distanceFromEnd: number }) => {
    if (distanceFromEnd < 0) {
      return;
    }
    if (totalSize === -1) {
      return;
    }
    const makePaginationCall = pageNumber * 10 < totalSize;
    if (makePaginationCall) {
      dispatch(fetchHCMyContests(pageNumber + 1));
    }
  };

  const renderMyContests = useMemo(() => {
    if (isEmpty(myContests)) {
      return <View />;
    }

    const newSectionedData = Object.keys(myContests).sort((a: string, b: string) => {
      if (dayjs(a, "DD MMMM YYYY").isAfter(dayjs(b, "DD MMMM YYYY"))) {
        return -1;
      }
      return 1;
    }).map(key => {
      const updatedData = myContests[key].map((item: any) => ({
        ...item,
        date: key,
      }));
      return { section: key, data: updatedData };
    });

    return (
      <BuyStarsSectionList
        sections={newSectionedData}
        handleKeyExtractor={(item, index) => index.toString()}
        onEndReachedThreshold={0.5}
        renderEmptyComponent={renderListEmptyComponent}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        renderItem={renderItem}
        onEndReached={handleOnEndReached}
        renderSectionHeader={renderSectionHeader}
        handleRefresh={handlePullToRefresh}
        stickySectionHeadersEnabled={false}
        isRefresh={false}
      />
    );
  }, [myContests]);

  return (
    !isEmpty(myContests) ? 
    <LinearGradient style={styles.containerStyle} locations={[-110, 1]} colors={['#edf4ff', '#9bc3ff']} useAngle={true} angle={180} >
      {renderMyContests}
    </LinearGradient>
     : null
  );
}

const styles = StyleSheet.create({
  categorySectionHeader: {
    padding: 10,
    fontSize: 14,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: AppColors.palette.blackColor,
  },
  customImageStyle: { 
    height: 123,
    width: 150
  },
  messageStyle: {
    fontSize: 16,
    textAlign: 'center',
  },
  containerStyle: {
    paddingTop: 15,
    height: '100%',
    width: '100%',
  },
});