export type UserRole =
  | "buyer"
  | "seller"
  | "advertiser"
  | "admin";

export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  role: UserRole;
  phone?: string;
  photoUrl?: string;
  country?: string;
  state?: string;
  city?: string;
  verified?: boolean;
  createdAt?: string;
}

export interface Product {
  $id?: string;
  sellerId: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: "new" | "used";
  images: string[];
  country: string;
  state: string;
  city: string;
  status: "active" | "pending" | "sold";
  createdAt?: string;
}

export interface Transaction {
  $id?: string;
  buyerId: string;
  sellerId: string;
  productId: string;
  amount: number;
  sellerCommission: number;
  buyerServiceCharge: number;
  status: "pending" | "paid" | "completed" | "cancelled";
  createdAt?: string;
}

export interface AdvertiserWallet {
  userId: string;
  balance: number;
  currency: "NGN";
}

export interface Advertisement {
  $id?: string;
  advertiserId: string;
  title: string;
  description: string;
  imageUrl?: string;
  packageDays: 1 | 3 | 7 | 14 | 30;
  amount: number;
  status: "pending" | "approved" | "rejected" | "active" | "expired";
  createdAt?: string;
}
