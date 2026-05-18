import React from 'react';
import { View, StyleSheet } from 'react-native';
import { CellType } from '../../constants/constants';
import Cell from '../cell/cell';
import TourneyCell from '../../ludo-tourney/common/tourney-cell';
import { LudoBoardType } from '../../cric-ludo-gameplay-scene/cric-ludo-gameplay-screen';
import { CellsManager } from '../../cric-ludo-gameplay-scene/ludo-cells-manager';
import { LudoHome } from '../ludo-home';

interface ShortCellsRowProps {
  shortCells: any[];
  isTournament: boolean;
  lowerUserStartPositionNumber?: number;
  lowerUserStartPositionColor?: string;
}

const ShortCellsRow: React.FC<ShortCellsRowProps> = ({
  shortCells,
  isTournament,
  lowerUserStartPositionNumber,
  lowerUserStartPositionColor,
}) => {
  if (!lowerUserStartPositionNumber) return null;

  const renderCells = (cellType: CellType) =>
    shortCells.map((value, index) => {
      const CellComponent = isTournament ? TourneyCell : Cell;
      return (
        <CellComponent
          key={`${cellType}-${index}`}
          cellType={cellType}
          boardType={LudoBoardType['2P']}
          index={index}
          ref={(ref: any) =>
            (CellsManager.getInstance().cellRefsManger[ref?.getCellName()] = ref)
          }
          positionNumber={lowerUserStartPositionNumber}
          myTokenColor={lowerUserStartPositionColor}
          isSmallCells={false}
        />
      );
    });

  return (
    <View style={styles.shortHorizontalContainer}>
      <View style={styles.shortCellContainer}>
        {renderCells(CellType.leftShortCell)}
      </View>
      <View style={styles.homeContainer}>
        <LudoHome boardtype={LudoBoardType['2P']} />
      </View>
      <View style={styles.shortCellContainer}>
        {renderCells(CellType.rightShortCell)}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  shortHorizontalContainer: {
    flexDirection: 'row',
    height:'22%',
    width: '100%',
    justifyContent: 'center',
  },
  shortCellContainer: {
    paddingVertical: 3,
    width: '9%',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: '100%',
  },
  homeContainer: {
    width: '30%',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
  },
});

export default React.memo(ShortCellsRow);
