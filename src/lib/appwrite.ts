import {
  Account,
  Client,
  Storage,
  TablesDB
} from "appwrite";

const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT;
const projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID;

export const client = new Client()
  .setEndpoint(endpoint)
  .setProject(projectId);

export const account = new Account(client);
export const tablesDB = new TablesDB(client);
export const storage = new Storage(client);

export const APPWRITE_DATABASE_ID =
  import.meta.env.VITE_APPWRITE_DATABASE_ID;

export const APPWRITE_MEDIA_BUCKET_ID =
  import.meta.env.VITE_APPWRITE_MEDIA_BUCKET_ID;
