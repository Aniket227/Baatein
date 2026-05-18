import { firebase, FirebaseDatabaseTypes } from '@react-native-firebase/database';
import { ENV_VARIABLES } from '../../config/aws-exports';
import { cricLudoSubscriberAdded, classicLudoSubscriberAdded, cricLudoSubscriberRemoved, classicLudoSubscriberRemoved } from '../../ludo/events/cric-ludo-events';
import { isFunction } from 'lodash';
import { buyStarsLogService } from '../../services/analyticsService';
import { CL_EVENT } from '../../services/analyticsService/cric-ludo-event-constants';
const database = firebase.app().database(ENV_VARIABLES.TRUMP_REALTIME_DB_URL);

export const getData = async (nodeAddress: string) => {
  const data = await (await database.ref(nodeAddress).once('value')).val()
  buyStarsLogService(CL_EVENT.DATA_RECEIVED, {
    address: nodeAddress,
    data: data
  }, true);
  return data
};

export const setData = async (nodeAddress: string, value: any) => {
  let response
  try {
    response = await database.ref(nodeAddress).set(value, (error) => {
      if (error) {
        buyStarsLogService(CL_EVENT.GET_DATA, {
          status: 'FAILED',
          address: nodeAddress,
          error: error?.message
        }, true);
      }
    })
    response = { success: true };
  }
  catch (err) {
    buyStarsLogService(CL_EVENT.GET_DATA, {
      status: 'FAILED',
      address: nodeAddress,
      error: err?.message
    }, true);
  }
  return response
};

export const updateData = async (nodeAddress: string, value: any) => {
  let response
  try {
    response = await database.ref(nodeAddress).update(value)
  }
  catch (err) {
  }
  return response
};

export const removeData = async (nodeAddress: string) => {
  let response
  try {
    response = await database.ref(nodeAddress).remove()
  }
  catch (err) {
  }
  return response
};

export const getReferenceNode = (nodeAddress: string) => database.ref(nodeAddress);

export const subscribeData = (
  nodeAddress: string,
  callback: (data: FirebaseDatabaseTypes.DataSnapshot, previousChildKey?: string | null | undefined) => void,
  otherParams: any = {}
): ((a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) => {
  const { isClassicLudo, gameId, matchMakingId, clVersion } = otherParams
  if (isClassicLudo || clVersion === "LUDO_V2") {
    classicLudoSubscriberAdded(nodeAddress)
  } else {
    cricLudoSubscriberAdded(nodeAddress)
  }
  const subscription = database
    .ref(nodeAddress)
    .on(
      'value',
      (snapshot) => {
        let val = snapshot.val();
        callback(val);
      },
      (error) => {
        if (isClassicLudo || clVersion === "LUDO_V2") {
          classicLudoSubscriberRemoved(nodeAddress, { error: error?.message })
        } else {
          cricLudoSubscriberRemoved(nodeAddress, { error: error?.message })
        }
      }
    );

  return subscription;
};

export const unsubscribeData = (
  nodeAddress: string,
  subscription: ((a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void),
  otherParams: any = {}
) => {
  const { isClassicLudo, gameId, matchMakingId, clVersion } = otherParams
  if (isClassicLudo || clVersion === "LUDO_V2") {
    classicLudoSubscriberRemoved(nodeAddress, matchMakingId, gameId)
  } else {
    cricLudoSubscriberRemoved(nodeAddress, matchMakingId, gameId)
  }
  if (isFunction(subscription)) {
    database.ref(nodeAddress).off('value', subscription);
  } else {
    database.ref(nodeAddress).off('value');
  }
}