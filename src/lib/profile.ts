import { ID, Query } from "appwrite";
import {
  tablesDB,
  APPWRITE_DATABASE_ID
} from "./appwrite";

const PROFILE_TABLE_ID = "profiles";

export async function createProfile(
  data: Record<string, unknown>
) {
  return await tablesDB.createRow({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: PROFILE_TABLE_ID,
    rowId: ID.unique(),
    data
  });
}

export async function getProfileByUserId(
  userId: string
) {
  const result = await tablesDB.listRows({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: PROFILE_TABLE_ID,
    queries: [
      Query.equal("userId", userId),
      Query.limit(1)
    ]
  });

  return result.rows[0] ?? null;
}

export async function updateProfile(
  rowId: string,
  data: Record<string, unknown>
) {
  return await tablesDB.updateRow({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: PROFILE_TABLE_ID,
    rowId,
    data
  });
}
