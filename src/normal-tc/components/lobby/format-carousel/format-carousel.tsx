import React from 'react';
import { FlatList } from 'react-native';
import { useSelector } from 'react-redux';
// import { RootState } from '../../../../redux/reducers';
import { FormatCarouselItem } from './format-carousel-item';
import styles from './format-carousel-styles';
import { RootState } from '../../../../store';

const { formatCarouselContainerStyle } = styles;

export const FormatCarousel: React.FC<any> = () => {
  const { normalTCAllContestFormats, normalTCSelectedFormatId } = useSelector(
    (state: RootState) => state.normaTCAllContests
  );

  const trumpAllContestFormatsArray = Object.keys(normalTCAllContestFormats);
  const renderItem = ({item}: {item: string, index: number}) => {
    return (
      <FormatCarouselItem
        key={item}
        format={normalTCAllContestFormats[parseInt(item)]}
        selected={normalTCSelectedFormatId === parseInt(item)}
        count={trumpAllContestFormatsArray.length}
      />
    );
  }

  return trumpAllContestFormatsArray.length > 1 ?(
    <FlatList
      data={trumpAllContestFormatsArray}
      contentContainerStyle={formatCarouselContainerStyle}
      renderItem={renderItem}
      horizontal
      keyExtractor={(item: string) => item}
     />
  ) : null;
};
