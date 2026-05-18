import firestore from '@react-native-firebase/firestore';

export const fetchFirestoreData = async (collection: string, document: string, maxRetries = 1, delay = 500): Promise<Object | null> => {
    let retries = 0;

    while (retries < maxRetries) {
        try {
            const docSnapshot = await firestore().collection(collection).doc(document).get();

            if (docSnapshot.exists) {
                return docSnapshot.data() || null;
            } else {

                return null;
            }
        } catch (error) {
            retries++;

            if (retries >= maxRetries) {
                return null;
            }

            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }

    return null;
};