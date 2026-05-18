import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { fetchCLMyContests } from '../../redux/actions/ludo-contests/action/cl-my-contests-action';
import { ContestCardShimmerComponent } from '../../../components/common/contest-card-shimmer';
import { RefreshControl, SectionList } from 'react-native';
import { palette } from '../../../theme/palette';
import { WINDOW_HEIGHT, WINDOW_WIDTH } from '../../../components/constants/Constants';
import LinearGradient from 'react-native-linear-gradient';
import isEmpty from 'lodash/isEmpty';
import { ICLMyContest } from '../../redux/actions/ludo-contests/action/cl-my-contests-action-types';
import { LudoLiveMyContestCard } from '../components/ludo-live-my-contest-card';

export const LudoLiveMyContestsScreen = () => {
  const dispatch = useDispatch();
  const myContests = useSelector((state: RootState) => state.clMyContests.myContests);
  const isLoading = useSelector((state: RootState) => state.clMyContests.myContestsLoading);

  const renderItem = ({ item }: { item: ICLMyContest; index: number }) => {
    return !item
      ? <ContestCardShimmerComponent />
      : <LudoLiveMyContestCard contest={item} />
  };

  const getAllContests = () => {
    dispatch(fetchCLMyContests({ pageNumber: 1, isRefresh: true }));
  };

  useEffect(() => {
    if (isEmpty(myContests)) {
      getAllContests();
    }
  }, []);

  const sectionListData = [
    { section: 'Contests', data: Object.values(myContests || {}).flat() }
  ];

  return (
          <LinearGradient style={styles.containerStyle} locations={[-110, 1]} colors={[palette.ludoGradientStart, palette.ludoGradientEnd]} useAngle={true} angle={180} >
      <View style={styles.subContainerStyle}>
        <SectionList
          sections={sectionListData}
          contentContainerStyle={styles.flatListContentContainerStyle}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={getAllContests}
              tintColor={palette.lightBlueLoaderColor}
            />
          }
        />
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  containerStyle: {
    paddingTop: 15,
    height: '100%',
    width: '100%',
  },
  subContainerStyle: {
    flex: 1,
  },
  flatListContentContainerStyle: {
    paddingBottom: WINDOW_HEIGHT * 0.048,
    width: WINDOW_WIDTH,
    alignItems: 'center',
  },
  separator: {
    height: 10,
    backgroundColor: 'transparent'
  }
}); 