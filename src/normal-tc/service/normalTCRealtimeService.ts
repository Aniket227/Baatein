import { firebase, FirebaseDatabaseTypes } from '@react-native-firebase/database';
import { ENV_VARIABLES } from '../../config/aws-exports';
import { buyStarsLogService } from '../../services/analyticsService';
import { TC_V4_EVENT_KEY } from '../../services/analyticsService/trump-event-constants';

const database = firebase.app().database(ENV_VARIABLES.TRUMP_V4_REALTIME_DB_URL);

export const getData = async (nodeAddress: string) => {
  buyStarsLogService(TC_V4_EVENT_KEY.GET_DATA, {
    address: nodeAddress
  }, true);
  return await (await database.ref(nodeAddress).once('value')).val();
}

export const setData = async (nodeAddress: string, value: any) => {
  let response
  try {
    response = await database.ref(nodeAddress).set(value)
  }
  catch (err) {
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

export const getReferenceNode = (nodeAddress: string) => database.ref(nodeAddress);

export const subscribeData = (
  nodeAddress: string,
  callback: (x: any) => any
): ((a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void) => {
  buyStarsLogService(TC_V4_EVENT_KEY.SUBSCRIBER_ADDED, {
    address: nodeAddress
  }, true);
  const subscription = database
    .ref(nodeAddress)
    .on('value', (snapshot) => {
      buyStarsLogService(TC_V4_EVENT_KEY.DATA_RECEIVED, {
        address: nodeAddress,
        data: snapshot.val()
      }, true);
      callback(snapshot.val());
    });
  return subscription;
};

export const unsubscribeData = (
  nodeAddress: string,
  subscription: ((a: FirebaseDatabaseTypes.DataSnapshot, b?: string | null | undefined) => void)
) => {
  buyStarsLogService(TC_V4_EVENT_KEY.SUBSCRIBER_REMOVED, {
    address: nodeAddress
  }, true);
  database.ref(nodeAddress).off('value', subscription);
}