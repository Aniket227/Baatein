import { memo } from 'react';
import { StyleSheet, View } from "react-native";
import TourneyCell from "../../ludo-tourney/common/tourney-cell";
import { CellsManager } from "../../cric-ludo-gameplay-scene/ludo-cells-manager";
import { CellType } from "../../constants/constants";
import { LudoBoardType } from "../../cric-ludo-gameplay-scene/cric-ludo-gameplay-screen";
import Cell from "../cell/cell";

interface ITallCellsRow {
    UserStartPositionNumber?: number,
    UserStartPositionColor?: string,
    MyUserStartPositionColor: string,
    tallCells: any,
    isTournament: boolean,
    cellType: CellType
}

export const TallCellsRow = memo(({ UserStartPositionNumber, UserStartPositionColor, MyUserStartPositionColor, tallCells, isTournament, cellType }: ITallCellsRow) => {
    return (
        <View style={styles.tallCellsContainer}>
            {
                UserStartPositionNumber
                    ? tallCells.map((value: any, index: number) => {
                        return isTournament
                            ? (
                                <TourneyCell
                                    key={`${value}-${index}`}
                                    cellType={cellType}
                                    boardType={LudoBoardType['2P']}
                                    index={index}
                                    ref={ref => (CellsManager.getInstance().cellRefsManger[ref?.getCellName()] = ref)}
                                    positionNumber={UserStartPositionNumber}
                                    positionColor={UserStartPositionColor}
                                    myTokenColor={MyUserStartPositionColor}
                                    isSmallCells={true}
                                />
                            )
                            : (
                            <View style={styles.cellContainer}>
                                <Cell
                                    key={`${value}-${index}`}
                                    cellType={cellType}
                                    boardType={LudoBoardType['2P']}
                                    index={index}
                                    ref={ref => (CellsManager.getInstance().cellRefsManger[ref?.getCellName()] = ref)}
                                    positionNumber={UserStartPositionNumber}
                                    positionColor={UserStartPositionColor}
                                    myTokenColor={MyUserStartPositionColor}
                                    isSmallCells={true}
                                />
                            </View>
                            );
                    })
                    : null
            }
        </View>
    );
});

const styles = StyleSheet.create({
  cellContainer: {
    height: '15%',
    width: "31%"
  },
  tallCellsContainer: {
    width: '30%',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    alignContent: 'space-between',
    height: '100%',
    paddingHorizontal: 2,
  },
})
