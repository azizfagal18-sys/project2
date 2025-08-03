import { createClient } from "@supabase/supabase-js";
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

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  throw new Error("SUPABASE_URL and SUPABASE_ANON_KEY environment variables are required");
}

console.log('Connecting to Supabase...');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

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

class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) return undefined;
    return data as User;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    if (error) return undefined;
    return data as User;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single();
    
    if (error) return undefined;
    return data as User;
  }

  async createUser(user: InsertUser): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .insert(user)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return data as User;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('users')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) return undefined;
    return data as User;
  }

  // Products
  async getProducts(limit = 20, offset = 0, category?: string, search?: string): Promise<Product[]> {
    let query = supabase
      .from('products')
      .select('*')
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (category) {
      query = query.eq('category', category);
    }

    if (search) {
      query = query.ilike('title', `%${search}%`);
    }

    const { data, error } = await query;
    
    if (error) throw new Error(error.message);
    return data as Product[];
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) return undefined;
    return data as Product;
  }

  async getProductsByUser(userId: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('uploaded_by', userId);
    
    if (error) throw new Error(error.message);
    return data as Product[];
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const { data, error } = await supabase
      .from('products')
      .insert(product)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return data as Product;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined> {
    const { data, error } = await supabase
      .from('products')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    
    if (error) return undefined;
    return data as Product;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);
    
    return !error;
  }

  async incrementDownloadCount(id: string): Promise<void> {
    const product = await this.getProduct(id);
    if (product) {
      await supabase
        .from('products')
        .update({ download_count: (product.download_count || 0) + 1 })
        .eq('id', id);
    }
  }

  // Purchases
  async getPurchasesByUser(userId: string): Promise<Purchase[]> {
    const { data, error } = await supabase
      .from('purchases')
      .select('*')
      .eq('user_id', userId);
    
    if (error) throw new Error(error.message);
    return data as Purchase[];
  }

  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const { data, error } = await supabase
      .from('purchases')
      .insert(purchase)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return data as Purchase;
  }

  async hasPurchased(userId: string, productId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('purchases')
      .select('id')
      .eq('user_id', userId)
      .eq('product_id', productId)
      .single();
    
    return !error && !!data;
  }

  // Favorites
  async getFavoritesByUser(userId: string): Promise<Favorite[]> {
    const { data, error } = await supabase
      .from('favorites')
      .select('*')
      .eq('user_id', userId);
    
    if (error) throw new Error(error.message);
    return data as Favorite[];
  }

  async addFavorite(favorite: InsertFavorite): Promise<Favorite> {
    const { data, error } = await supabase
      .from('favorites')
      .insert(favorite)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return data as Favorite;
  }

  async removeFavorite(userId: string, productId: string): Promise<boolean> {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('product_id', productId);
    
    return !error;
  }

  async isFavorited(userId: string, productId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('favorites')
      .select('id')
      .eq('user_id', userId)
      .eq('product_id', productId)
      .single();
    
    return !error && !!data;
  }

  // Notifications
  async getNotificationsByUser(userId: string): Promise<Notification[]> {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(error.message);
    return data as Notification[];
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const { data, error } = await supabase
      .from('notifications')
      .insert(notification)
      .select()
      .single();
    
    if (error) throw new Error(error.message);
    return data as Notification;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id);
  }

  // Admin
  async getAllUsers(): Promise<User[]> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(error.message);
    return data as User[];
  }

  async getPendingProducts(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_approved', false);
    
    if (error) throw new Error(error.message);
    return data as Product[];
  }

  async approveProduct(id: string): Promise<void> {
    await supabase
      .from('products')
      .update({ is_approved: true })
      .eq('id', id);
  }

  async rejectProduct(id: string): Promise<void> {
    await supabase
      .from('products')
      .delete()
      .eq('id', id);
  }

  async getDashboardStats(): Promise<{
    totalUsers: number;
    totalProducts: number;
    totalRevenue: number;
    pendingReviews: number;
  }> {
    const [usersResult, productsResult, pendingResult] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('products').select('*', { count: 'exact', head: true }),
      supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_approved', false)
    ]);

    const { data: revenueData } = await supabase
      .from('products')
      .select('price')
      .eq('is_approved', true)
      .not('price', 'is', null);

    const totalRevenue = revenueData?.reduce((sum, product) => 
      sum + (parseFloat(product.price) || 0), 0) || 0;

    return {
      totalUsers: usersResult.count || 0,
      totalProducts: productsResult.count || 0,
      totalRevenue,
      pendingReviews: pendingResult.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();
