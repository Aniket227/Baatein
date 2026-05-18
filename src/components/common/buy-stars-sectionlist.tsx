import React, { JSX } from 'react';
import { SectionList, RefreshControl, ViewStyle } from 'react-native';
import { AppColors } from '../../theme/colors';

interface IBuyStarsSectionList {
  sections: Array<{ section: string; data: Array<any> }>;
  listKey?: string;
  flatListContainerStyle?: ViewStyle;
  flatListContentContainerStyle?: ViewStyle | ViewStyle[];
  handleKeyExtractor: (item:any, index:number) => string;
  handleRefresh?: () => void;
  handleScroll?: (event:any) => void;
  isRefresh?: boolean;
  onEndReached?: ({ distanceFromEnd }: { distanceFromEnd: number }) => void;
  onEndReachedThreshold?: number;
  onKeyboardDidHide?: () => void;
  onKeyboardDidShow?: () => void;
  onScrollBeginDrag?: () => void;
  removeClippedSubviews?: boolean;
  renderEmptyComponent?: () => JSX.Element | null;
  renderHeaderComponent?: () => JSX.Element | null;
  renderFooterComponent?: () => JSX.Element | null;
  renderItemSeparatorComponent?: () => JSX.Element | null;
  renderItem: ({ item, index }: { item: any; index: number }) => JSX.Element | null;
  renderSectionHeader: ({ section, data }: { section: string; data: Array<any> }) => JSX.Element | null;
  shouldKeyBoardAvoid?: boolean;
  showsHorizontalScrollIndicator?: boolean;
  showsVerticalScrollIndicator?: boolean;
  stickySectionHeadersEnabled?: boolean;
  getItemLayout?:
    | ((
        data: any[] | null | undefined,
        index: number
      ) => {
        length: number;
        offset: number;
        index: number;
      })
    | undefined;
}

export const BuyStarsSectionList: React.FC<IBuyStarsSectionList> = (props: IBuyStarsSectionList) => {
  const {
    sections,
    flatListContainerStyle,
    flatListContentContainerStyle,
    getItemLayout,
    handleKeyExtractor,
    handleRefresh,
    handleScroll,
    isRefresh,
    listKey,
    onEndReached,
    onEndReachedThreshold,
    onKeyboardDidHide,
    onKeyboardDidShow,
    onScrollBeginDrag,
    removeClippedSubviews,
    renderEmptyComponent,
    renderFooterComponent,
    renderHeaderComponent,
    renderItem,
    renderSectionHeader,
    renderItemSeparatorComponent,
    shouldKeyBoardAvoid,
    stickySectionHeadersEnabled,
    showsHorizontalScrollIndicator,
    showsVerticalScrollIndicator,
  } = props;

  return (
    <SectionList
      keyboardShouldPersistTaps={'handled'}
      contentContainerStyle={flatListContentContainerStyle}
      sections={sections}
      getItemLayout={getItemLayout}
      ItemSeparatorComponent={renderItemSeparatorComponent}
      keyExtractor={handleKeyExtractor}
      ListEmptyComponent={renderEmptyComponent}
      ListFooterComponent={renderFooterComponent}
      ListHeaderComponent={renderHeaderComponent}
      listKey={listKey}
      onEndReached={onEndReached}
      onEndReachedThreshold={onEndReachedThreshold}
      onScroll={handleScroll}
      onScrollBeginDrag={onScrollBeginDrag}
      removeClippedSubviews={removeClippedSubviews}
      renderItem={renderItem}
      showsHorizontalScrollIndicator={showsHorizontalScrollIndicator}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      style={flatListContainerStyle}
      renderSectionHeader={renderSectionHeader}
      stickySectionHeadersEnabled={stickySectionHeadersEnabled}
      refreshControl={
        handleRefresh && (
          <RefreshControl
            tintColor={AppColors.palette.lightBlueLoaderColor}
            onRefresh={handleRefresh}
            refreshing={isRefresh || false}
          />
        )
      }
    />
  );
};

BuyStarsSectionList.defaultProps = {
  onKeyboardDidHide: () => {},
  onKeyboardDidShow: () => {},
  shouldKeyBoardAvoid: false,
};
