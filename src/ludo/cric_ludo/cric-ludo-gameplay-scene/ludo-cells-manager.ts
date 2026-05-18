import { PlayersPosition } from "../constants/constants";
import { Token_Game_State } from "../../redux/actions/ludo-game/ludo-actions-types";
import { classicLudoTokenPressed, cricLudoTokenPressed } from "../../../ludo/events/cric-ludo-events";
import LudoSubscriptionManager from "../ludo-firebase-subscribers-manger";
import store from "../../../store";
import { FIREBASE_RTDB_CONSTANTS } from "../../ludo-constants";
import TournamentLudoSubscriptionManager from "../tournament-ludo-firebase-subscribers-manager";
import { buyStarsLogService } from "../../../services/analyticsService";
import { CL_EVENT_KEY } from "../../../services/analyticsService/cric-ludo-event-constants";

export class CellsManager {
  cellRefsManger: { [id: string]: any } = {}
  tokenCellRefs: { [id: string]: any } = {}
  animating: boolean = false
  removeQueue: any[] = []
  addQueue: any[] = []
  static instance: CellsManager | null = null
  HopAnimationTimeMS: any = null
  isClassicLudo: any = null
  isTournament: boolean = false
  myAuthId: string = ''
  startFloatingTokenAnimation?: (
    path: { x: number; y: number }[],
    imageSource: any,
    onMoveEnd: () => void
  ) => void;

  static getInstance() {
    if (!this.instance) {
      this.instance = new CellsManager();
      this.instance.HopAnimationTimeMS = 180;
      this.instance.isClassicLudo = store.getState().ludo.isClassicLudo
      this.instance.isTournament = store.getState().ludo?.contest?.isTournament || false
      this.instance.myAuthId = store.getState()?.user?.authUid || ''
    }
    return this.instance;
  }

  cellPositionMap: Record<string, { x: number; y: number }> = {}

  setCellPosition(cellName: string, position: { x: number; y: number }) {
    this.cellPositionMap[cellName] = position;
  }

  getCellPosition(cellName: string): { x: number; y: number } | null {
    return this.cellPositionMap[cellName] || null;
  }

  static resetInstance() {
    this.instance =  null;
  }

  async moveToken(userId: string, tokenId: string, newCellName: string, colour: string, userPosition: PlayersPosition, classicLudoTrue?: boolean, tokenScore?: number) {

    if(!this.isTournament && store.getState().ludo?.contest?.isTournament){
      this.isTournament = await store.getState().ludo?.contest?.isTournament || false
      this.HopAnimationTimeMS = 180;
      this.isClassicLudo = await store.getState().ludo.isClassicLudo
      this.myAuthId = await store.getState()?.user?.authUid || ''
    }

    const tokenName = userId + '_' + tokenId;
    const oldTokenCellRef = this.tokenCellRefs[tokenName];

    const homeLineCellCount = store.getState().ludo.homeLineCellCount
    if (oldTokenCellRef) {
      const oldCellName = oldTokenCellRef.getCellName()
      const oldCellNumber = oldCellName.match(/\d+(?=\D*$)/)[0]
      const newCellNumber = newCellName.match(/\d+(?=\D*$)/)[0]
      const indexNew = newCellName.search(/\d+(?=\D*$)/)

      if (oldCellNumber !== null && newCellNumber !== null) {
        const isOldCellOnMainLine = oldCellName.includes('Main')
        const isNewCellOnMainLine = newCellName.includes('Main')
        const path = []
        let mainLinePrefix = 'Main_'
        let homeLinePrefix = ''
        let turningPoint: null | number = null
        const userStartMainLinePosition = store.getState().ludo[userPosition]?.startMainLinePoistion
        switch (true) {
          case isOldCellOnMainLine && isNewCellOnMainLine && newCellName !== mainLinePrefix + userStartMainLinePosition:
            if (parseInt(newCellNumber) < parseInt(oldCellNumber)) {
              for (let i = parseInt(oldCellNumber); i <= 32; i++) {
                path.push(mainLinePrefix + i)
              }
              for (let i = 1; i <= parseInt(newCellNumber); i++) {
                path.push(mainLinePrefix + i)
              }
            }
            else {
              for (let i = parseInt(oldCellNumber); i <= parseInt(newCellNumber); i++) {
                path.push(mainLinePrefix + i)
              }
            }
            break
          case isOldCellOnMainLine && isNewCellOnMainLine && newCellName === mainLinePrefix + userStartMainLinePosition:
            path.push(oldCellName, newCellName)
            break
          case isOldCellOnMainLine && !isNewCellOnMainLine:
            homeLinePrefix = newCellName.slice(0, indexNew)
            turningPoint = userStartMainLinePosition === 2
              ? 32
              : userStartMainLinePosition === 18
                ? 16
                : null
            if (!!turningPoint) {
              if (turningPoint < parseInt(oldCellNumber)) {
                for (let i = parseInt(oldCellNumber); i <= 32; i++) {
                  path.push(mainLinePrefix + i)
                }
                for (let i = 1; i <= turningPoint; i++) {
                  path.push(mainLinePrefix + i)
                }
              }
              else {
                for (let i = parseInt(oldCellNumber); i <= turningPoint; i++) {
                  path.push(mainLinePrefix + i)
                }
              }
              let i = 1
              do {
                path.push(homeLinePrefix + i)
              }
              while (homeLinePrefix + i++ !== newCellName)
            }
            break
          case !isOldCellOnMainLine && !isNewCellOnMainLine:
            homeLinePrefix = newCellName.slice(0, indexNew)
            if (classicLudoTrue) {
              for (let i = parseInt(oldCellNumber); i <= Math.min(parseInt(newCellNumber), homeLineCellCount + 1); i++) {
                path.push(homeLinePrefix + i)
              }
            } else {
              for (let i = parseInt(oldCellNumber); i <= parseInt(newCellNumber); i++) {
                path.push(homeLinePrefix + i)
              }
            }

            break
          case !isOldCellOnMainLine && isNewCellOnMainLine:
            if(this.isTournament){
              TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.tokensReachedHome + '/' + userId]?.getValue()
            }else{
              LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.tokensReachedHome + '/' + userId]?.getValue()
            }
            homeLinePrefix = oldCellName.slice(0, oldCellName.lastIndexOf(oldCellNumber))
            turningPoint = homeLineCellCount
            for (let i = parseInt(oldCellNumber); i <= turningPoint; i++) {
              path.push(homeLinePrefix + i)
            }
            path.push(mainLinePrefix + newCellNumber)
            break
        }

        const xyPath = path
          .map(cellName => this.getCellPosition(cellName))
          .filter(Boolean) as { x: number; y: number }[];

        const tokenColour = colour

        if (xyPath.length > 1 && this.startFloatingTokenAnimation) {
          this.animating = true;
          if (this.tokenCellRefs[tokenName] && this.tokenCellRefs[tokenName] !== this.cellRefsManger[newCellName]) {
            this.tokenCellRefs[tokenName].remove(colour, parseInt(tokenId) + 1);
          }
          this.startFloatingTokenAnimation(xyPath, tokenColour, () => {
            if (this.cellRefsManger[newCellName]) {
              this.cellRefsManger[newCellName].add(colour, parseInt(tokenId) + 1, true, tokenScore);
              this.tokenCellRefs[tokenName] = this.cellRefsManger[newCellName];
            }
            if (this.isTournament) {
              TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.message]?.getValue()
              if (userPosition === PlayersPosition.bottom) {
                TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.turnsLeft + '/' + userId]?.getValue()
              }
              TournamentLudoSubscriptionManager.getInstance().finishDelayedActionsQueue()
            } else {
              LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.message]?.getValue()
              if (userPosition === PlayersPosition.bottom) {
                LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.turnsLeft + '/' + userId]?.getValue()
              }
              LudoSubscriptionManager.getInstance().finishDelayedActionsQueue()
            }
            const tokenState: Token_Game_State | undefined = store.getState().ludo[userPosition]?.tokens[parseInt(tokenId)]?.state
            if ((tokenState && tokenState !== Token_Game_State.PLAYING) || tokenState === Token_Game_State.HOME) {
              this.cellRefsManger[newCellName]?.remove(colour, parseInt(tokenId) + 1)
              if (this.tokenCellRefs[tokenName]) delete this.tokenCellRefs[tokenName];
            }
            else {
              this.tokenCellRefs[tokenName] = this.cellRefsManger[newCellName];
            }
            while (this.removeQueue.length) {
              this.removeTokenFromBoard(...(this.removeQueue.shift() || []))
            }
            while (this.addQueue.length) {
              this.moveToken(...(this.addQueue.shift() || []))
            }
            this.animating = false;
          });
        }

        if(this.isTournament){
          if (userId === this.myAuthId) {
            const { gameId, currentRound } = store.getState().ludo
            if (this.isClassicLudo) {
              classicLudoTokenPressed(gameId, this.myAuthId, tokenId, colour, path.length - 1, oldCellName, newCellName, currentRound)
            } else {
              cricLudoTokenPressed(gameId, this.myAuthId, tokenId, colour, path.length - 1, oldCellName, newCellName, currentRound)
            }
          }
        }else{
          if (userId === this.myAuthId) {
            const { gameId, currentRound } = store.getState().ludo
            if (this.isClassicLudo) {
              classicLudoTokenPressed(gameId, this.myAuthId, tokenId, colour, path.length - 1, oldCellName, newCellName, currentRound)
            } else {
              cricLudoTokenPressed(gameId, this.myAuthId, tokenId, colour, path.length - 1, oldCellName, newCellName, currentRound)
            }
          }
        }
      }
    } else {
      const newCellRef = this.cellRefsManger[newCellName];
      buyStarsLogService(CL_EVENT_KEY.GAME_STATE_UPDATED, {
        reason: "New Token added at start cell",
        [CL_EVENT_KEY.GAME_ID]: store.getState().ludo?.gameId,
        [CL_EVENT_KEY.TOKEN_ID]: parseInt(tokenId) + 1,
        [CL_EVENT_KEY.TOKEN_COLOR]: colour,
        [CL_EVENT_KEY.TOKEN_FINAL_POSITION]: newCellName
      });
      if (newCellRef) {
        newCellRef.add(colour, parseInt(tokenId) + 1, true, tokenScore);
        this.tokenCellRefs[tokenName] = newCellRef;
      }
    }
  }

  removeTokenFromBoard(userId: string, tokenId: string, cellName: string, colour: string) {
    const tokenName = userId + '_' + tokenId;
    const oldTokenCellRef = this.tokenCellRefs[tokenName];
    if (oldTokenCellRef) {
      oldTokenCellRef.remove(colour, parseInt(tokenId) + 1, true);
      delete this.tokenCellRefs[tokenName];
    }
  }

}

