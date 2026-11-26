import { doc, getDocFromServer } from 'firebase/firestore';
import { db } from './config';

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase connection note: client appears offline or connecting to mock');
    }
    // Document does not exist or connection tested
    return false;
  }
}
