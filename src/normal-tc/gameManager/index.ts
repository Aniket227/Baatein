import { Store } from "redux";
import store from "../../store";
import { UpdateTableId } from "../normal-tc-redux/actions/normal-tc-static-data/normal-tc-static-data-action";
import Constants from '../service/constants';
import { subscribeData, unsubscribeData } from "../service/normalTCRealtimeService";
const { routes } = Constants;
const {
    prefix,
    matchMaking,
} = routes;

class GameManager {
    gameStore: Store
    constructor(store: Store) {
        this.gameStore = store
    }
    prepareGame = (joinId: number) => {
        return new Promise((res, rej) => {
            const subscription = subscribeData(prefix + matchMaking + '/' + joinId, (tableId: string) => {
                if (tableId) {
                    store.dispatch(UpdateTableId(tableId))
                    unsubscribeData(prefix + matchMaking + '/' + joinId, subscription)
                    res(tableId)
                }
            })
        })
    }
}

export default new GameManager(store)
