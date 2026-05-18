import { View, FlatList, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store';
import LudoSelectorItem from './ludo-selector-item';
import { SCREEN_HEIGHT } from '../../../../components/constants/Constants';

const LudoSelector = () => {

  const clAllContestFormats = useSelector((state: RootState) => state.clAllContests.clAllContestFormats);
  const contestFormatIdForSelectedTab = useSelector((state: RootState) => state.clAllContests.contestFormatIdForSelectedTab);
  const clAllContestFormatsArray = Object.keys(clAllContestFormats);
  const renderItem = ({ item }: { item: string }) => {

    return (
      <LudoSelectorItem
        key={item}
        format={clAllContestFormats[parseInt(item)]}
        selected={contestFormatIdForSelectedTab === parseInt(item)}
        count={clAllContestFormatsArray.length}
      />
    );
  };

  return clAllContestFormatsArray.length > 1 ? (
    <View style={styles.container}>
      <FlatList
        data={clAllContestFormatsArray}
        contentContainerStyle={styles.formatCarouselContainerStyle}
        renderItem={renderItem}
        horizontal
        keyExtractor={(item: string) => item}
      />
    </View>
  ) : null
};

export default LudoSelector;

export const styles = StyleSheet.create({
  container: {
    height: SCREEN_HEIGHT * 0.1,
    alignItems: 'center',
    justifyContent: 'flex-start'
  },
  formatCarouselContainerStyle: {
    justifyContent: 'flex-start',
    alignItems: 'flex-start'
  },
});
