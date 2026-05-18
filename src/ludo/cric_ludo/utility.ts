import { SpecialCells } from "../redux/actions/ludo-game/ludo-actions-types";
import { CellType } from "./constants/constants";
import { LudoBoardType } from "./cric-ludo-gameplay-scene/cric-ludo-gameplay-screen";

const handleUpperTallCell_2 = (index: number): string => {
  if (index > 6 && index < 12) {
    return `Home_2_${index - 6}`;
  } else if (index < 6) {
    return `Main_${15 - index}`;
  } else if (index >= 12 && index < 18) {
    return `Main_${index + 5}`;
  }
  return `Main_${10 + index}`;
};

const handleLowerTallCell_2 = (index: number): string => {
  if (index >= 6 && index < 11) {
    return `Home_1_${11 - index}`;
  } else if (index < 6) {
    return `Main_${6 - index}`;
  } else if (index > 11 && index < 18) {
    return `Main_${index + 14}`;
  }
  return `Main_${index + 21}`;
};

const handleUpperTallCell_18 = (index: number): string => {
  if (index > 6 && index < 12) {
    return `Home_1_${index - 6}`;
  } else if (index < 6) {
    return `Main_${31 - index}`;
  } else if (index >= 12 && index < 18) {
    return `Main_${index - 11}`;
  }
  return `Main_${26 + index}`;
};

const handleLowerTallCell_18 = (index: number): string => {
  if (index >= 6 && index < 11) {
    return `Home_2_${11 - index}`;
  } else if (index < 6) {
    return `Main_${22 - index}`;
  } else if (index > 11 && index < 18) {
    return `Main_${index - 2}`;
  }
  return `Main_${index + 5}`;
};

export const getCellName = (
  boardType: LudoBoardType,
  cellType: CellType,
  index: number,
  lowerUserStartPositionNumber: number
): string => {
  switch (boardType) {
    case LudoBoardType['2P']:
      switch (cellType) {
        case CellType.upperTallCell:
          if (lowerUserStartPositionNumber === 2) {
            return handleUpperTallCell_2(index);
          } else if (lowerUserStartPositionNumber === 18) {
            return handleUpperTallCell_18(index);
          }
        case CellType.lowerTallCell:
          if (lowerUserStartPositionNumber === 2) {
            return handleLowerTallCell_2(index);
          } else if (lowerUserStartPositionNumber === 18) {
            return handleLowerTallCell_18(index);
          }
        case CellType.leftShortCell:
          if (lowerUserStartPositionNumber === 2) {
            return `Main_${9 - index}`;
          } else if (lowerUserStartPositionNumber === 18) {
            return `Main_${25 - index}`;
          }
        case CellType.rightShortCell:
          if (lowerUserStartPositionNumber === 2) {
            return `Main_${index + 23}`;
          } else if (lowerUserStartPositionNumber === 18) {
            return `Main_${index + 7}`;
          }
        default:
          return `2P_Unknown_Cell_${index}`;
      }

    case LudoBoardType['3P']:
      switch (cellType) {
        case CellType.upperTallCell:
          return `3P_Upper_Main_${index}`;
        case CellType.lowerTallCell:
          return `3P_Lower_Main_${index}`;
        case CellType.leftShortCell:
          return `3P_Left_Main_${index}`;
        case CellType.rightShortCell:
          return `3P_Right_Main_${index}`;
        default:
          return `3P_Unknown_Cell_${index}`;
      }

    case LudoBoardType['4P']:
      switch (cellType) {
        case CellType.upperTallCell:
          return `4P_Upper_Main_${index}`;
        case CellType.lowerTallCell:
          return `4P_Lower_Main_${index}`;
        case CellType.leftShortCell:
          return `4P_Left_Main_${index}`;
        case CellType.rightShortCell:
          return `4P_Right_Main_${index}`;
        default:
          return `4P_Unknown_Cell_${index}`;
      }

    default:
      return `Unknown_BoardType_Cell_${index}`;
  }
};

export const checkSpecialCell = (cellName: string, specialCells: SpecialCells) => {
  const cellTypeMap: Record<string, Set<string>> = {};
  Object.keys(specialCells).forEach(key => {
    cellTypeMap[key] = new Set(specialCells[key]);
  });

  if (!cellName) return { isSpecialCell: false, isWicket: false, isStar: false, specialType: null };

  const isWicket = cellTypeMap['cricBowled']?.has(cellName) || false;
  const isStar = (cellTypeMap['cricStars']?.has(cellName) && !cellName.includes('Home')) || false;

  let specialType = null;

  if (cellTypeMap['cricFour']?.has(cellName)) {
    specialType = 4;
  } else if (cellTypeMap['cricSix']?.has(cellName)) {
    specialType = 6;
  } else if (cellTypeMap['cricOne']?.has(cellName)) {
    specialType = 1;
  } else if (cellTypeMap['cricTwo']?.has(cellName)) {
    specialType = 2;
  } else if (cellTypeMap['cricThree']?.has(cellName)) {
    specialType = 3;
  }

  const isSpecialCell = isWicket || isStar || specialType !== null;

  return { isSpecialCell, isWicket, isStar, specialType };
};



export const rearrangeTokens = (tokens: string[]): string[] => {
  const tokenGroups: { [key: string]: string[] } = {};
  
  tokens.forEach((token) => {
    if (!tokenGroups[token]) {
      tokenGroups[token] = [];
    }
    tokenGroups[token].push(token);
  });

  const result: string[] = new Array();

  for (const [key, value] of Object.entries(tokenGroups)) {
      for (let ele of value){
        result.push(ele)
      }
      delete tokenGroups[key]
  }
  return result;
};