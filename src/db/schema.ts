import { pgTable, serial, text, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull().default(""),
  image: text("image").notNull(),
  price: integer("price").notNull(),
  oldPrice: integer("old_price"),
  rating: integer("rating").notNull().default(5),
  badge: text("badge"),
  inStock: boolean("in_stock").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull().unique(),
  email: text("email"),
  passwordHash: text("password_hash").notNull(),
  wishlist: jsonb("wishlist").$type<number[]>().notNull().default([]),
  preferredTheme: text("preferred_theme").notNull().default("light"),
  defaultPincode: text("default_pincode"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cateringRequests = pgTable("catering_requests", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id"),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  eventType: text("event_type").notNull(),
  eventDate: text("event_date").notNull(),
  guests: integer("guests").notNull(),
  notes: text("notes").notNull().default(""),
  status: text("status").notNull().default("New"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id"),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  address: text("address").notNull(),
  pincode: text("pincode").notNull(),
  items: jsonb("items").notNull(),
  total: integer("total").notNull(),
  status: text("status").notNull().default("New"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
