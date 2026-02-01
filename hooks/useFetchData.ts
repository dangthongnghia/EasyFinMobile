// hooks/useFetchData.ts
// Custom Hook để fetch dữ liệu real-time từ Firestore

import { useState, useEffect } from "react";
import {
  collection,
  query,
  onSnapshot,
  QueryConstraint,
  DocumentData,
  Timestamp,
} from "firebase/firestore";
import { db } from "../config/firebase";

// ============ Types ============
export interface FetchDataState<T> {
  data: T[];
  loading: boolean;
  error: string | null;
}

// Helper để convert Firestore Timestamp sang Date
const convertTimestamps = (data: DocumentData): DocumentData => {
  const converted: DocumentData = { ...data };
  
  Object.keys(converted).forEach((key) => {
    if (converted[key] instanceof Timestamp) {
      converted[key] = converted[key].toDate();
    }
  });
  
  return converted;
};

/**
 * Custom Hook để lấy dữ liệu real-time từ Firestore
 * Sử dụng onSnapshot để lắng nghe thay đổi
 * 
 * @param collectionName - Tên collection trong Firestore
 * @param constraints - Các điều kiện query (where, orderBy, limit, etc.)
 * @returns Object chứa data, loading, error
 * 
 * @example
 * const { data, loading, error } = useFetchData<WalletType>(
 *   "wallets",
 *   [where("userId", "==", user.uid), orderBy("created", "desc")]
 * );
 */
function useFetchData<T = DocumentData>(
  collectionName: string,
  constraints: QueryConstraint[] = []
): FetchDataState<T> {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Reset state khi collectionName hoặc constraints thay đổi
    setLoading(true);
    setError(null);

    // Tạo query với các constraints
    const collectionRef = collection(db, collectionName);
    const q = constraints.length > 0 
      ? query(collectionRef, ...constraints) 
      : query(collectionRef);

    // Subscribe với onSnapshot để real-time updates
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const documents: T[] = [];
        
        querySnapshot.forEach((doc) => {
          const docData = convertTimestamps(doc.data());
          documents.push({
            id: doc.id,
            ...docData,
          } as T);
        });

        setData(documents);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error(`Lỗi fetch ${collectionName}:`, err);
        setError(err.message || "Đã xảy ra lỗi khi tải dữ liệu");
        setLoading(false);
      }
    );

    // Cleanup: Hủy subscription khi component unmount
    // hoặc khi dependencies thay đổi
    return () => {
      console.log(`Unsubscribe từ collection: ${collectionName}`);
      unsubscribe();
    };
  }, [collectionName, JSON.stringify(constraints)]);

  return { data, loading, error };
}

export default useFetchData;
