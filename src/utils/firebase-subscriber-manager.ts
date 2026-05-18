import { firebase } from "@react-native-firebase/database";
import { ENV_VARIABLES } from "../config/aws-exports";

const db = firebase.app().database(ENV_VARIABLES.TRUMP_REALTIME_DB_URL);

type Callback = (data: any) => void;

class FirebaseSubscriberManager {
  private listeners: Record<string, any> = {};

  subscribe(path: string, callback: Callback) {
    const ref = db.ref(path);
    const listener = ref.on("value", snapshot => {
      callback(snapshot.val());
    });

    this.listeners[path] = { ref, listener };
  }

  unsubscribe(path: string) {
    const listenerData = this.listeners[path];

    if (listenerData) {
      listenerData.ref.off("value", listenerData.listener);
      delete this.listeners[path];
    }
  }

  async getOnce(path: string) {
    const snapshot = await db.ref(path).once("value");
    return snapshot.val();
  }

  async setData(path: string, value: any) {
    return db.ref(path).set(value);
  }

  async updateData(path: string, value: any) {
    return db.ref(path).update(value);
  }

  async removeData(path: string) {
    return db.ref(path).remove();
  }

  unsubscribeAll() {
    Object.keys(this.listeners).forEach(path => {
      const { ref, listener } = this.listeners[path];
      ref.off("value", listener);
    });

    this.listeners = {};
  }
}

export default new FirebaseSubscriberManager();