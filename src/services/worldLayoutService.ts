import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Area0Layout } from '../types/game';
import { normalizeArea0Layout } from '../utils/area0Layout';

const AREA0_LAYOUT_DOC = doc(db, 'worldLayouts', 'area_0');

export function subscribeToArea0Layout(
  onLayout: (layout: Area0Layout | null, fromCache: boolean) => void,
  onError: (error: Error) => void
): () => void {
  return onSnapshot(
    AREA0_LAYOUT_DOC,
    { includeMetadataChanges: true },
    (snapshot) => {
      if (!snapshot.exists()) {
        onLayout(null, snapshot.metadata.fromCache);
        return;
      }

      try {
        onLayout(normalizeArea0Layout(snapshot.data()), snapshot.metadata.fromCache);
      } catch (error) {
        onError(error instanceof Error ? error : new Error(String(error)));
      }
    },
    (error) => onError(error)
  );
}

export async function saveArea0Layout(layout: Area0Layout): Promise<void> {
  const safeLayout = normalizeArea0Layout(layout);
  await setDoc(AREA0_LAYOUT_DOC, {
    ...safeLayout,
    updatedAt: serverTimestamp(),
  });
}
