import { NORMAL_TC_SET_TABLE_ID, 
        RESET_NORMAL_TC_STATIC_DATA, 
        NormalTCStaticDataDispatchType,
        CAPT_VC_SELECTED,
        NORMAL_TC_STAT_SELECTED,
        NORMAL_TC_CAPT_ALLOWED,
        NORMAL_TC_VICE_CAPT_ALLOWED
} from "../../actions";

export interface StaticOptions {
    tableId: string;
    captVCSelected: boolean;
    statSelected: boolean;
    isCaptAllowed: boolean;
    isViceCaptAllowed: boolean
}
const initialState = {
    tableId: '',
    captVCSelected: false,
    statSelected: false,
    isCaptAllowed: false,
    isViceCaptAllowed: false
}
export const nTCStaticDataReducer = (state: StaticOptions = initialState, action: NormalTCStaticDataDispatchType) => {
    switch (action.type) {
        case NORMAL_TC_SET_TABLE_ID:
            return {
                ...state,
                tableId: action?.payload || ''
            };
        case CAPT_VC_SELECTED:
            return {
                ...state,
                captVCSelected: action?.payload || false
            };
        case NORMAL_TC_STAT_SELECTED:
            return {
                ...state,
                statSelected: action?.payload || false
            };
        case NORMAL_TC_CAPT_ALLOWED:
            return {
                ...state,
                isCaptAllowed: action?.payload || false
            };
        case NORMAL_TC_VICE_CAPT_ALLOWED:
            return {
                ...state,
                isViceCaptAllowed: action?.payload || false
            };
        case RESET_NORMAL_TC_STATIC_DATA:
            return initialState
        default:
            return state
    }
}