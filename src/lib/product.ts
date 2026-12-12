import { ID, Query } from "appwrite";
import {
  tablesDB,
  APPWRITE_DATABASE_ID
} from "./appwrite";

const PRODUCTS_TABLE_ID = "products";

export async function createProduct(
  data: Record<string, unknown>
) {
  return await tablesDB.createRow({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: PRODUCTS_TABLE_ID,
    rowId: ID.unique(),
    data
  });
}

export async function getProducts() {
  return await tablesDB.listRows({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: PRODUCTS_TABLE_ID,
    queries: [
      Query.equal("status", "active"),
      Query.orderDesc("$createdAt")
    ]
  });
}

export async function getSellerProducts(
  sellerId: string
) {
  return await tablesDB.listRows({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: PRODUCTS_TABLE_ID,
    queries: [
      Query.equal("sellerId", sellerId),
      Query.orderDesc("$createdAt")
    ]
  });
}

export async function updateProduct(
  rowId: string,
  data: Record<string, unknown>
) {
  return await tablesDB.updateRow({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: PRODUCTS_TABLE_ID,
    rowId,
    data
  });
}

export async function deleteProduct(rowId: string) {
  return await tablesDB.deleteRow({
    databaseId: APPWRITE_DATABASE_ID,
    tableId: PRODUCTS_TABLE_ID,
    rowId
  });
}
