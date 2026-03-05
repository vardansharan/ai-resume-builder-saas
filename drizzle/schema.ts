import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, boolean, decimal } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Resumes table - stores resume metadata and content
 */
export const resumes = mysqlTable("resumes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  template: varchar("template", { length: 50 }).default("modern").notNull(), // modern, classic, creative
  resumeData: json("resumeData").$type<ResumeData>().notNull(),
  atsScore: int("atsScore"),
  isPublic: boolean("isPublic").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Resume = typeof resumes.$inferSelect;
export type InsertResume = typeof resumes.$inferInsert;

/**
 * Downloads table - tracks resume downloads
 */
export const downloads = mysqlTable("downloads", {
  id: int("id").autoincrement().primaryKey(),
  resumeId: int("resumeId").notNull(),
  downloadedAt: timestamp("downloadedAt").defaultNow().notNull(),
});

export type Download = typeof downloads.$inferSelect;
export type InsertDownload = typeof downloads.$inferInsert;

/**
 * Pricing plans table - stores subscription plans
 */
export const pricingPlans = mysqlTable("pricingPlans", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(), // free, pro
  price: decimal("price", { precision: 10, scale: 2 }).default("0"),
  currency: varchar("currency", { length: 3 }).default("INR"),
  resumeLimit: int("resumeLimit").default(1),
  hasAtsScoring: boolean("hasAtsScoring").default(false),
  hasCoverLetter: boolean("hasCoverLetter").default(false),
  hasPremiumTemplates: boolean("hasPremiumTemplates").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PricingPlan = typeof pricingPlans.$inferSelect;
export type InsertPricingPlan = typeof pricingPlans.$inferInsert;

/**
 * User subscriptions table - tracks user's current plan
 */
export const userSubscriptions = mysqlTable("userSubscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  planId: int("planId").notNull(),
  subscribedAt: timestamp("subscribedAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt"),
});

export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type InsertUserSubscription = typeof userSubscriptions.$inferInsert;

/**
 * Resume data type definition
 */
export interface ResumeData {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    summary?: string;
  };
  education: Array<{
    id: string;
    degree: string;
    university: string;
    graduationYear: string;
    gpa?: string;
  }>;
  experience: Array<{
    id: string;
    companyName: string;
    role: string;
    startDate: string;
    endDate: string;
    currentlyWorking: boolean;
    description: string;
  }>;
  skills: Array<{
    id: string;
    skill: string;
    proficiency?: string;
  }>;
  projects: Array<{
    id: string;
    projectTitle: string;
    description: string;
    technologiesUsed: string[];
    link?: string;
  }>;
  certifications: Array<{
    id: string;
    certificationName: string;
    issuer: string;
    issueDate: string;
    expiryDate?: string;
  }>;
}

/**
 * Relations
 */
export const usersRelations = relations(users, ({ many, one }) => ({
  resumes: many(resumes),
  subscription: one(userSubscriptions),
}));

export const resumesRelations = relations(resumes, ({ one, many }) => ({
  user: one(users, {
    fields: [resumes.userId],
    references: [users.id],
  }),
  downloads: many(downloads),
}));

export const downloadsRelations = relations(downloads, ({ one }) => ({
  resume: one(resumes, {
    fields: [downloads.resumeId],
    references: [resumes.id],
  }),
}));

export const userSubscriptionsRelations = relations(userSubscriptions, ({ one }) => ({
  user: one(users, {
    fields: [userSubscriptions.userId],
    references: [users.id],
  }),
  plan: one(pricingPlans, {
    fields: [userSubscriptions.planId],
    references: [pricingPlans.id],
  }),
}));