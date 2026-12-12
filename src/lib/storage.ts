import { ID } from "appwrite";
import {
  storage,
  APPWRITE_MEDIA_BUCKET_ID
} from "./appwrite";

export async function uploadMedia(file: File) {
  return await storage.createFile(
    APPWRITE_MEDIA_BUCKET_ID,
    ID.unique(),
    file
  );
}

export function getMediaUrl(fileId: string) {
  return storage.getFileView(
    APPWRITE_MEDIA_BUCKET_ID,
    fileId
  );
}

export async function deleteMedia(fileId: string) {
  return await storage.deleteFile(
    APPWRITE_MEDIA_BUCKET_ID,
    fileId
  );
}
