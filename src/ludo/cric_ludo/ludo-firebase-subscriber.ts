import store from '../../store';
import { subscribeData, unsubscribeData, getData } from './realtimeService';
import LudoSubscriptionManager from './ludo-firebase-subscribers-manger';
import TournamentLudoSubscriptionManager from './tournament-ludo-firebase-subscribers-manager';


class LudoSubscriber {
  on: any = null
  singleSubCall: any = null
  off: any = null
  subRef: any = null
  singleSubRef: any = null
  singleSubRefAddress: any = null
  subRefAddress: any = null
  getValue: any = null
  logValues: boolean = false
  ludoSubscriptionManager: TournamentLudoSubscriptionManager | LudoSubscriptionManager | null = null

  constructor(key: string, address: string, action: any, log: boolean = false) {
    this.ludoSubscriptionManager = store.getState().ludo.contest?.isTournament ? TournamentLudoSubscriptionManager.getInstance() : LudoSubscriptionManager.getInstance()
    const subsManager = this.ludoSubscriptionManager?.subscriptions
    if (subsManager[key]) {
      subsManager[key]?.off()
      delete subsManager[key]
    }
    this.singleSubCall = async (currentValue: any, showLog = false) => {
      if (this.singleSubRef) {
        if (address === this.singleSubRefAddress) {
          return
        }
        unsubscribeData(this.singleSubRefAddress, this.singleSubCall, {
          gameId: this.ludoSubscriptionManager?.gameId,
          isClassicLudo: this.ludoSubscriptionManager?.isClassicLudo,
          matchMakingId: this.ludoSubscriptionManager?.matchMakingId,
          clVersion: this.ludoSubscriptionManager?.clVersion
        })
        this.singleSubCall = null
      }
      this.singleSubRef = subscribeData(
        address,
        (value) => {
          if (currentValue !== value) {
            if (showLog || this.logValues) console.log('singleSubCall new value for:', address, 'is', value)
            action(value)
            unsubscribeData(address, this.singleSubRef, {
              gameId: this.ludoSubscriptionManager?.gameId,
              isClassicLudo: this.ludoSubscriptionManager?.isClassicLudo,
              matchMakingId: this.ludoSubscriptionManager?.matchMakingId,
              clVersion: this.ludoSubscriptionManager?.clVersion
            })
            this.singleSubRef = null
          }
        },
        {
          gameId: this.ludoSubscriptionManager?.gameId,
          isClassicLudo: this.ludoSubscriptionManager?.isClassicLudo,
          matchMakingId: this.ludoSubscriptionManager?.matchMakingId,
          clVersion: this.ludoSubscriptionManager?.clVersion
        }
      )
      if (showLog || this.logValues) console.log('singleSubCall setupDone for:', address, 'currentValue', currentValue)
      this.singleSubRefAddress = address

    }

    this.on = (showLog = false) => {
      this.logValues = showLog
      if (showLog) console.log('ON subscribing to address:', address)
      if (this.subRef) {
        // console.log('Old sub found for address:', this.subRefAddress)
        if (address === this.subRefAddress) {
          return
        }
        unsubscribeData(this.subRefAddress, this.subRef, {
          gameId: this.ludoSubscriptionManager?.gameId,
          isClassicLudo: this.ludoSubscriptionManager?.isClassicLudo,
          matchMakingId: this.ludoSubscriptionManager?.matchMakingId,
          clVersion: this.ludoSubscriptionManager?.clVersion
        })
        this.subRef = null
      }
      this.subRef = subscribeData(
        address,
        (value) => {
          action(value)
          if (this.singleSubRef) {
            unsubscribeData(address, this.singleSubRef, {
              gameId: this.ludoSubscriptionManager?.gameId,
              isClassicLudo: this.ludoSubscriptionManager?.isClassicLudo,
              matchMakingId: this.ludoSubscriptionManager?.matchMakingId,
              clVersion: this.ludoSubscriptionManager?.clVersion
            })
            this.singleSubRef = null
          }
        },
        {
          gameId: this.ludoSubscriptionManager?.gameId,
          isClassicLudo: this.ludoSubscriptionManager?.isClassicLudo,
          matchMakingId: this.ludoSubscriptionManager?.matchMakingId,
          clVersion: this.ludoSubscriptionManager?.clVersion
        }
      )
      this.subRefAddress = address
    }

    this.off = (showLog = false) => {
      if (this.subRef) {
        if (showLog) console.log('OFF unsubscribing from address:', address)
        unsubscribeData(address, this.subRef,
          {
            gameId: this.ludoSubscriptionManager?.gameId,
            isClassicLudo: this.ludoSubscriptionManager?.isClassicLudo,
            matchMakingId: this.ludoSubscriptionManager?.matchMakingId,
            clVersion: this.ludoSubscriptionManager?.clVersion
          })
        this.subRef = null
      }
      if (this.singleSubRef) {
        unsubscribeData(this.singleSubRefAddress, this.singleSubRef, {
          gameId: this.ludoSubscriptionManager?.gameId,
          isClassicLudo: this.ludoSubscriptionManager?.isClassicLudo,
          matchMakingId: this.ludoSubscriptionManager?.matchMakingId,
          clVersion: this.ludoSubscriptionManager?.clVersion
        })
        this.singleSubRef = null
      }
    }

    this.getValue = async (showLog = false) => {
      const value = await getData(address)
      if (showLog || this.logValues) console.log('getValue from address:', address, 'value:', value)
      action(value)
      if (this.singleSubRef) {
        unsubscribeData(address, this.singleSubRef, {
          gameId: this.ludoSubscriptionManager?.gameId,
          isClassicLudo: this.ludoSubscriptionManager?.isClassicLudo,
          matchMakingId: this.ludoSubscriptionManager?.matchMakingId,
          clVersion: this.ludoSubscriptionManager?.clVersion
        })
        this.singleSubRef = null
      }
      return value
    }
    if (log) {
      console.log('LudoSubscriber created for address:', address)
    }
    subsManager[key] = this
  }
}

export default LudoSubscriber;


