import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq, desc, like, and, sql as sqlOperator } from "drizzle-orm";
import {
  type User,
  type InsertUser,
  type Product,
  type InsertProduct,
  type Purchase,
  type InsertPurchase,
  type Favorite,
  type InsertFavorite,
  type Notification,
  type InsertNotification,
  users,
  products,
  purchases,
  favorites,
  notifications,
} from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

// Parse the DATABASE_URL and properly encode special characters in password
let databaseUrl = process.env.DATABASE_URL;
if (databaseUrl && databaseUrl.includes('Admin@@@18')) {
  databaseUrl = databaseUrl.replace('Admin@@@18', encodeURIComponent('Admin@@@18'));
}

const client = postgres(databaseUrl, {
  ssl: 'require',
  max: 1,
  idle_timeout: 20,
  connect_timeout: 60,
});
const db = drizzle(client);

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  
  // Products
  getProducts(limit?: number, offset?: number, category?: string, search?: string): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductsByUser(userId: string): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  incrementDownloadCount(id: string): Promise<void>;
  
  // Purchases
  getPurchasesByUser(userId: string): Promise<Purchase[]>;
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  hasPurchased(userId: string, productId: string): Promise<boolean>;
  
  // Favorites
  getFavoritesByUser(userId: string): Promise<Favorite[]>;
  addFavorite(favorite: InsertFavorite): Promise<Favorite>;
  removeFavorite(userId: string, productId: string): Promise<boolean>;
  isFavorited(userId: string, productId: string): Promise<boolean>;
  
  // Notifications
  getNotificationsByUser(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;
  
  // Admin
  getAllUsers(): Promise<User[]>;
  getPendingProducts(): Promise<Product[]>;
  approveProduct(id: string): Promise<void>;
  rejectProduct(id: string): Promise<void>;
  getDashboardStats(): Promise<{
    totalUsers: number;
    totalProducts: number;
    totalRevenue: number;
    pendingReviews: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set({ ...updates, updated_at: sqlOperator`now()` })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  // Products
  async getProducts(limit = 20, offset = 0, category?: string, search?: string): Promise<Product[]> {
    let conditions = [eq(products.is_approved, true)];

    if (category) {
      conditions.push(eq(products.category, category));
    }

    if (search) {
      conditions.push(like(products.title, `%${search}%`));
    }

    return await db
      .select()
      .from(products)
      .where(and(...conditions))
      .orderBy(desc(products.created_at))
      .limit(limit)
      .offset(offset);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return result[0];
  }

  async getProductsByUser(userId: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.uploaded_by, userId));
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const result = await db.insert(products).values([product]).returning();
    return result[0];
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined> {
    const result = await db
      .update(products)
      .set({ ...updates, updated_at: sqlOperator`now()` })
      .where(eq(products.id, id))
      .returning();
    return result[0];
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id));
    return result.count > 0;
  }

  async incrementDownloadCount(id: string): Promise<void> {
    await db
      .update(products)
      .set({ download_count: sql`${products.download_count} + 1` })
      .where(eq(products.id, id));
  }

  // Purchases
  async getPurchasesByUser(userId: string): Promise<Purchase[]> {
    return await db.select().from(purchases).where(eq(purchases.user_id, userId));
  }

  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const result = await db.insert(purchases).values(purchase).returning();
    return result[0];
  }

  async hasPurchased(userId: string, productId: string): Promise<boolean> {
    const result = await db
      .select()
      .from(purchases)
      .where(and(eq(purchases.user_id, userId), eq(purchases.product_id, productId)))
      .limit(1);
    return result.length > 0;
  }

  // Favorites
  async getFavoritesByUser(userId: string): Promise<Favorite[]> {
    return await db.select().from(favorites).where(eq(favorites.user_id, userId));
  }

  async addFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const result = await db.insert(favorites).values(favorite).returning();
    return result[0];
  }

  async removeFavorite(userId: string, productId: string): Promise<boolean> {
    const result = await db
      .delete(favorites)
      .where(and(eq(favorites.user_id, userId), eq(favorites.product_id, productId)));
    return result.count > 0;
  }

  async isFavorited(userId: string, productId: string): Promise<boolean> {
    const result = await db
      .select()
      .from(favorites)
      .where(and(eq(favorites.user_id, userId), eq(favorites.product_id, productId)))
      .limit(1);
    return result.length > 0;
  }

  // Notifications
  async getNotificationsByUser(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.user_id, userId))
      .orderBy(desc(notifications.created_at));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const result = await db.insert(notifications).values(notification).returning();
    return result[0];
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db.update(notifications).set({ is_read: true }).where(eq(notifications.id, id));
  }

  // Admin
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.created_at));
  }

  async getPendingProducts(): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.is_approved, false));
  }

  async approveProduct(id: string): Promise<void> {
    await db.update(products).set({ is_approved: true }).where(eq(products.id, id));
  }

  async rejectProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async getDashboardStats(): Promise<{
    totalUsers: number;
    totalProducts: number;
    totalRevenue: number;
    pendingReviews: number;
  }> {
    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [productCount] = await db.select({ count: sql<number>`count(*)` }).from(products);
    const [pendingCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(eq(products.is_approved, false));
    const [revenueResult] = await db
      .select({ total: sql<number>`sum(${purchases.amount_paid})` })
      .from(purchases);

    return {
      totalUsers: userCount.count,
      totalProducts: productCount.count,
      totalRevenue: revenueResult.total || 0,
      pendingReviews: pendingCount.count,
    };
  }
}

export const storage = new DatabaseStorage();
