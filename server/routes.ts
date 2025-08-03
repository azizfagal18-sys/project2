import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertProductSchema, insertPurchaseSchema, insertFavoriteSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByEmail(userData.email);
      
      if (existingUser) {
        return res.status(400).json({ error: "User with this email already exists" });
      }

      const user = await storage.createUser(userData);
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ error: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.getUserByEmail(email);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      console.error("Login error:", error);
      res.status(400).json({ error: "Login failed" });
    }
  });

  // Products routes
  app.get("/api/products", async (req, res) => {
    try {
      const { limit, offset, category, search } = req.query;
      const products = await storage.getProducts(
        limit ? parseInt(limit as string) : undefined,
        offset ? parseInt(offset as string) : undefined,
        category as string,
        search as string
      );
      res.json(products);
    } catch (error) {
      console.error("Products fetch error:", error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Product fetch error:", error);
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error) {
      console.error("Product creation error:", error);
      res.status(400).json({ error: "Failed to create product" });
    }
  });

  app.get("/api/products/user/:userId", async (req, res) => {
    try {
      const products = await storage.getProductsByUser(req.params.userId);
      res.json(products);
    } catch (error) {
      console.error("User products fetch error:", error);
      res.status(500).json({ error: "Failed to fetch user products" });
    }
  });

  app.post("/api/products/:id/download", async (req, res) => {
    try {
      const { userId } = req.body;
      const product = await storage.getProduct(req.params.id);
      
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      // Check if user has purchased the product (if it's not free)
      if (!product.is_free) {
        const hasPurchased = await storage.hasPurchased(userId, req.params.id);
        if (!hasPurchased) {
          return res.status(403).json({ error: "Product not purchased" });
        }
      }

      await storage.incrementDownloadCount(req.params.id);
      res.json({ downloadUrl: product.file_url });
    } catch (error) {
      console.error("Download error:", error);
      res.status(500).json({ error: "Download failed" });
    }
  });

  // Purchases routes
  app.post("/api/purchases", async (req, res) => {
    try {
      const purchaseData = insertPurchaseSchema.parse(req.body);
      const purchase = await storage.createPurchase(purchaseData);
      res.json(purchase);
    } catch (error) {
      console.error("Purchase creation error:", error);
      res.status(400).json({ error: "Failed to create purchase" });
    }
  });

  app.get("/api/purchases/user/:userId", async (req, res) => {
    try {
      const purchases = await storage.getPurchasesByUser(req.params.userId);
      res.json(purchases);
    } catch (error) {
      console.error("Purchases fetch error:", error);
      res.status(500).json({ error: "Failed to fetch purchases" });
    }
  });

  // Favorites routes
  app.get("/api/favorites/user/:userId", async (req, res) => {
    try {
      const favorites = await storage.getFavoritesByUser(req.params.userId);
      res.json(favorites);
    } catch (error) {
      console.error("Favorites fetch error:", error);
      res.status(500).json({ error: "Failed to fetch favorites" });
    }
  });

  app.post("/api/favorites", async (req, res) => {
    try {
      const favoriteData = insertFavoriteSchema.parse(req.body);
      const favorite = await storage.addFavorite(favoriteData);
      res.json(favorite);
    } catch (error) {
      console.error("Favorite creation error:", error);
      res.status(400).json({ error: "Failed to add favorite" });
    }
  });

  app.delete("/api/favorites/:userId/:productId", async (req, res) => {
    try {
      const success = await storage.removeFavorite(req.params.userId, req.params.productId);
      if (!success) {
        return res.status(404).json({ error: "Favorite not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Favorite removal error:", error);
      res.status(500).json({ error: "Failed to remove favorite" });
    }
  });

  // Admin routes
  app.get("/api/admin/stats", async (req, res) => {
    try {
      // TODO: Add admin auth check
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Stats fetch error:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.get("/api/admin/users", async (req, res) => {
    try {
      // TODO: Add admin auth check
      const users = await storage.getAllUsers();
      res.json(users.map(user => ({ ...user, password: undefined })));
    } catch (error) {
      console.error("Users fetch error:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/products/pending", async (req, res) => {
    try {
      // TODO: Add admin auth check
      const products = await storage.getPendingProducts();
      res.json(products);
    } catch (error) {
      console.error("Pending products fetch error:", error);
      res.status(500).json({ error: "Failed to fetch pending products" });
    }
  });

  app.post("/api/admin/products/:id/approve", async (req, res) => {
    try {
      // TODO: Add admin auth check
      await storage.approveProduct(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Product approval error:", error);
      res.status(500).json({ error: "Failed to approve product" });
    }
  });

  app.post("/api/admin/products/:id/reject", async (req, res) => {
    try {
      // TODO: Add admin auth check
      await storage.rejectProduct(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Product rejection error:", error);
      res.status(500).json({ error: "Failed to reject product" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
