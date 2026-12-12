import { ID, Query } from "appwrite";
import {
  databases,
  APPWRITE_DATABASE_ID
} from "./appwrite";

export async function createDocument(
  collectionId: string,
  data: Record<string, unknown>
) {
  return await databases.createDocument(
    APPWRITE_DATABASE_ID,
    collectionId,
    ID.unique(),
    data
  );
}

export async function getDocuments(
  collectionId: string
) {
  return await databases.listDocuments(
    APPWRITE_DATABASE_ID,
    collectionId,
    [Query.orderDesc("$createdAt")]
  );
}

export async function getDocument(
  collectionId: string,
  documentId: string
) {
  return await databases.getDocument(
    APPWRITE_DATABASE_ID,
    collectionId,
    documentId
  );
}

export async function updateDocument(
  collectionId: string,
  documentId: string,
  data: Record<string, unknown>
) {
  return await databases.updateDocument(
    APPWRITE_DATABASE_ID,
    collectionId,
    documentId,
    data
  );
}

export async function deleteDocument(
  collectionId: string,
  documentId: string
) {
  return await databases.deleteDocument(
    APPWRITE_DATABASE_ID,
    collectionId,
    documentId
  );
}
