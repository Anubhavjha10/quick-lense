import fs from "fs/promises";
import path from "path";
import { shopCatalog, shopCategoryTabs } from "@/data/products";
import { collections } from "@/data/collections";
import { hashPassword, generateId } from "@/lib/admin/crypto";
import {
  ALL_PERMISSIONS,
  type ActivityRecord,
  type CategoryRecord,
  type NotificationRecord,
  type ProductRecord,
  type QuickLenseDatabase,
} from "@/lib/admin/types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "quicklense-db.json");

const CATEGORY_IMAGE_MAP: Record<string, { description: string; image: string }> = {
  "Optical Frames": {
    description:
      "Lightweight acetate and slim metal optical frames crafted for balanced all-day comfort.",
    image: "/offer/18c0af0c-f4a1-484f-9141-297401d80cbf.png",
  },
  Sunglasses: {
    description:
      "Tinted sun lenses across timeless and modern silhouettes built for everyday outdoor wear.",
    image: "/others/8028e4627b84d16f84581f0bc379e0ad.jpg",
  },
  Aviators: {
    description:
      "Iconic teardrop aviator frames sculpted with double bridges and slender metallic temples.",
    image: "/others/cc9c75a9eb7c6e5cee1975ceedb0d9a0.jpg",
  },
  Wayfarer: {
    description:
      "Classic trapezoidal acetate frames delivering confident everyday framing and crisp edges.",
    image: "/others/146c86a67aec1b902ab4ecef836dfb04.jpg",
  },
  "Round Frames": {
    description:
      "Balanced round silhouettes with keyhole bridges and contoured rims for effortless style.",
    image: "/others/f3ad03722e2a8cdb3bfbd672040769f5.jpg",
  },
  "Square & Rectangle": {
    description:
      "Structured square and rectangular profiles engineered with beveled acetate and clean lines.",
    image: "/others/9e63a89253fd2a7372e9e4732a586374.jpg",
  },
};

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildInitialDatabase(): QuickLenseDatabase {
  const now = new Date().toISOString();

  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || "1234";

  const seededCategories: CategoryRecord[] = shopCategoryTabs
    .filter((tab) => tab !== "All Eyewear")
    .map((name, idx) => {
      const meta = CATEGORY_IMAGE_MAP[name];
      const matchedCollection = collections.find(
        (c) => slugify(c.name) === slugify(name)
      );
      return {
        id: `cat_${idx + 1}`,
        name,
        slug: slugify(name),
        description:
          meta?.description ??
          matchedCollection?.description ??
          `Curated ${name} eyewear collection for Quick Lense.`,
        image:
          meta?.image ??
          matchedCollection?.image ??
          "/others/14411b388e42a556faf51faa50522971.jpg",
        status: "active",
        isCollectionTab: true,
        createdAt: now,
        updatedAt: now,
      };
    });

  const seededProducts: ProductRecord[] = shopCatalog.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    description: item.description,
    price: item.price,
    originalPrice: item.originalPrice ?? null,
    stock: item.id % 3 === 0 ? 6 : 24,
    lowStockThreshold: 8,
    image: item.image,
    images: [item.image],
    rating: item.rating,
    reviews: item.reviews,
    sizes: [...item.sizes],
    defaultSize: item.defaultSize,
    colors: item.colors.map((c) => ({ ...c })),
    frameShape: item.frameShape ?? "",
    frameMaterial: item.frameMaterial ?? "",
    badge: item.badge ?? "",
    filterTags: item.filterTags ? [...item.filterTags] : ["All Eyewear", item.category],
    collectionSlugs: item.collectionSlugs ? [...item.collectionSlugs] : [],
    imageStyle: item.imageStyle ?? "contain",
    status: "active",
    featured: Boolean(item.badge && ["POPULAR", "ICONIC", "TOP RATED"].includes(item.badge)),
    createdAt: now,
    updatedAt: now,
  }));

  const initialActivity: ActivityRecord = {
    id: generateId("act"),
    actorId: "usr_admin_root",
    actorName: "System",
    action: "initialize",
    entityType: "settings",
    entityId: "quicklense",
    summary: `Initialized Quick Lense admin database with ${seededCategories.length} categories and ${seededProducts.length} existing catalog frames.`,
    createdAt: now,
  };

  const initialNotification: NotificationRecord = {
    id: generateId("notif"),
    title: "Temporary admin password active",
    message:
      "Update the initial administrator password from your Profile page for production security.",
    type: "system",
    read: false,
    href: "/admin/profile",
    createdAt: now,
  };

  return {
    version: 1,
    users: [
      {
        id: "usr_admin_root",
        username: "admin",
        name: "Quick Lense Admin",
        email: "admin@quicklense.local",
        avatar: "",
        role: "super_admin",
        roleTitle: "Main Administrator",
        status: "active",
        permissions: [...ALL_PERMISSIONS],
        passwordHash: hashPassword(initialPassword),
        mustChangePassword: true,
        createdAt: now,
        updatedAt: now,
        lastLoginAt: null,
      },
    ],
    sessions: [],
    categories: seededCategories,
    products: seededProducts,
    orders: [],
    deliveryPartners: [],
    payments: [],
    activities: [initialActivity],
    notifications: [initialNotification],
    settings: {
      storeName: "Quick Lense",
      supportEmail: "",
      supportPhone: "",
      currency: "USD",
      lowStockDefault: 8,
      defaultShippingFee: 0,
      freeShippingThreshold: 0,
      updatedAt: now,
    },
  };
}

let writeQueue: Promise<unknown> = Promise.resolve();

async function ensureDbFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    const initial = buildInitialDatabase();
    await atomicWrite(initial);
  }
}

async function atomicWrite(db: QuickLenseDatabase): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tempPath, DB_PATH);
}

export async function readDb(): Promise<QuickLenseDatabase> {
  await ensureDbFile();
  const raw = await fs.readFile(DB_PATH, "utf8");
  return JSON.parse(raw) as QuickLenseDatabase;
}

export async function mutateDb<T>(
  mutator: (db: QuickLenseDatabase) => Promise<T> | T
): Promise<T> {
  const run = async (): Promise<T> => {
    await ensureDbFile();
    const raw = await fs.readFile(DB_PATH, "utf8");
    const db = JSON.parse(raw) as QuickLenseDatabase;
    const result = await mutator(db);
    await atomicWrite(db);
    return result;
  };

  const next = writeQueue.then(run, run);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export function appendActivity(
  db: QuickLenseDatabase,
  entry: Omit<ActivityRecord, "id" | "createdAt">
): void {
  db.activities.unshift({
    ...entry,
    id: generateId("act"),
    createdAt: new Date().toISOString(),
  });
  if (db.activities.length > 250) {
    db.activities.length = 250;
  }
}

export function appendNotification(
  db: QuickLenseDatabase,
  entry: Omit<NotificationRecord, "id" | "createdAt" | "read">
): void {
  db.notifications.unshift({
    ...entry,
    id: generateId("notif"),
    read: false,
    createdAt: new Date().toISOString(),
  });
  if (db.notifications.length > 100) {
    db.notifications.length = 100;
  }
}

export { slugify };
