import { collection, addDoc, deleteDoc, doc, getDocs, updateDoc, query, orderBy, serverTimestamp, type Firestore } from 'firebase/firestore';

export type WorkspaceId = 'personal' | 'family' | 'dpc' | 'hospital';
export type RecordValues = Record<string, string>;
export type RecordInput = { moduleId: string; workspaceId: WorkspaceId; values: RecordValues };
export type StoredRecord = RecordInput & { id: string };

/** Caller must pass the verified Firebase Auth user UID, never a user-entered ID. */
export function createRecordsRepository(db: Firestore, ownerUid: string) {
  if (!ownerUid.trim()) throw new Error('Authenticated owner UID required');
  const records = collection(db, 'users', ownerUid, 'records');
  return {
    async list(): Promise<StoredRecord[]> {
      const result = await getDocs(query(records, orderBy('createdAt', 'desc')));
      return result.docs.map(snapshot => {
        const data = snapshot.data();
        return {
          id: snapshot.id,
          moduleId: data.moduleId,
          workspaceId: data.workspaceId,
          values: data.values,
        } as StoredRecord;
      });
    },
    async create(input: RecordInput) {
      if (!input.moduleId.trim() || !input.values.title?.trim()) throw new Error('Module and title required');
      return addDoc(records, { ...input, ownerUid, schemaVersion: 1, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    },
    async update(id: string, values: RecordValues) {
      if (!id.trim() || !values.title?.trim()) throw new Error('Record ID and title required');
      return updateDoc(doc(records, id), { values, updatedAt: serverTimestamp() });
    },
    async remove(id: string) {
      if (!id.trim()) throw new Error('Record ID required');
      return deleteDoc(doc(records, id));
    },
  };
}
