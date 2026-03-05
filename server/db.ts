import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, resumes, InsertResume, Resume, downloads, InsertDownload, pricingPlans, userSubscriptions, InsertUserSubscription, UserSubscription } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Resume operations
export async function createResume(resume: InsertResume): Promise<Resume | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create resume: database not available");
    return null;
  }

  try {
    const result = await db.insert(resumes).values(resume);
    const insertedId = (result as any).insertId;
    const created = await db.select().from(resumes).where(eq(resumes.id, insertedId)).limit(1);
    return created.length > 0 ? created[0] : null;
  } catch (error) {
    console.error("[Database] Failed to create resume:", error);
    return null;
  }
}

export async function getResumesByUserId(userId: number): Promise<Resume[]> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get resumes: database not available");
    return [];
  }

  try {
    return await db.select().from(resumes).where(eq(resumes.userId, userId));
  } catch (error) {
    console.error("[Database] Failed to get resumes:", error);
    return [];
  }
}

export async function getResumeById(id: number): Promise<Resume | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get resume: database not available");
    return null;
  }

  try {
    const result = await db.select().from(resumes).where(eq(resumes.id, id)).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get resume:", error);
    return null;
  }
}

export async function updateResume(id: number, data: Partial<InsertResume>): Promise<Resume | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update resume: database not available");
    return null;
  }

  try {
    await db.update(resumes).set({ ...data, updatedAt: new Date() }).where(eq(resumes.id, id));
    return await getResumeById(id);
  } catch (error) {
    console.error("[Database] Failed to update resume:", error);
    return null;
  }
}

export async function deleteResume(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot delete resume: database not available");
    return false;
  }

  try {
    await db.delete(downloads).where(eq(downloads.resumeId, id));
    await db.delete(resumes).where(eq(resumes.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete resume:", error);
    return false;
  }
}

// Download tracking
export async function recordDownload(resumeId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot record download: database not available");
    return false;
  }

  try {
    await db.insert(downloads).values({ resumeId });
    return true;
  } catch (error) {
    console.error("[Database] Failed to record download:", error);
    return false;
  }
}

// Subscription operations
export async function getFreePlan(): Promise<any | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db.select().from(pricingPlans).where(eq(pricingPlans.name, "free")).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get free plan:", error);
    return null;
  }
}

export async function getUserSubscription(userId: number): Promise<UserSubscription | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db.select().from(userSubscriptions).where(eq(userSubscriptions.userId, userId)).limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get user subscription:", error);
    return null;
  }
}

export async function createUserSubscription(subscription: InsertUserSubscription): Promise<UserSubscription | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    await db.insert(userSubscriptions).values(subscription);
    return await getUserSubscription(subscription.userId);
  } catch (error) {
    console.error("[Database] Failed to create subscription:", error);
    return null;
  }
}
