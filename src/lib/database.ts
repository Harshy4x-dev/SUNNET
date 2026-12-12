import { ID, Query } from "appwrite";
import {
  tablesDB,
  APPWRITE_DATABASE_ID
} from "./appwrite";

export async function createDocument(
  tableId: string,
  data: Record<string, any>
) {
  return await tablesDB.createRow({
    databaseId: APPWRITE_DATABASE_ID,
    tableId,
    rowId: ID.unique(),
    data
  });
}

export async function getDocuments(tableId: string) {
  return await tablesDB.listRows({
    databaseId: APPWRITE_DATABASE_ID,
    tableId,
    queries: [Query.orderDesc("$createdAt")]
  });
}

export async function getDocument(
  tableId: string,
  rowId: string
) {
  return await tablesDB.getRow({
    databaseId: APPWRITE_DATABASE_ID,
    tableId,
    rowId
  });
}

export async function updateDocument(
  tableId: string,
  rowId: string,
  data: Record<string, any>
) {
  return await tablesDB.updateRow({
    databaseId: APPWRITE_DATABASE_ID,
    tableId,
    rowId,
    data
  });
}

export async function deleteDocument(
  tableId: string,
  rowId: string
) {
  return await tablesDB.deleteRow({
    databaseId: APPWRITE_DATABASE_ID,
    tableId,
    rowId
  });
}
