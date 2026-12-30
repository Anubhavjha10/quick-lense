export type AdminRole = "super_admin" | "sub_admin";

export type PermissionKey =
  | "dashboard.view"
  | "categories.view"
  | "categories.add"
  | "categories.edit"
  | "categories.delete"
  | "products.view"
  | "products.add"
  | "products.edit"
  | "products.delete"
  | "orders.view"
  | "orders.edit"
  | "delivery.view"
  | "delivery.add"
  | "delivery.edit"
  | "delivery.delete"
  | "payments.view"
  | "subadmins.manage"
  | "settings.access";

export const ALL_PERMISSIONS: PermissionKey[] = [
  "dashboard.view",
  "categories.view",
  "categories.add",
  "categories.edit",
  "categories.delete",
  "products.view",
  "products.add",
  "products.edit",
  "products.delete",
  "orders.view",
  "orders.edit",
  "delivery.view",
  "delivery.add",
  "delivery.edit",
  "delivery.delete",
  "payments.view",
  "subadmins.manage",
  "settings.access",
];

export interface PermissionGroup {
  label: string;
  description: string;
  items: { key: PermissionKey; label: string }[];
}

export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    label: "Dashboard",
    description: "Access overview metrics and analytics",
    items: [{ key: "dashboard.view", label: "Dashboard Access" }],
  },
  {
    label: "Categories",
    description: "Manage eyewear categories and status",
    items: [
      { key: "categories.view", label: "View" },
      { key: "categories.add", label: "Add" },
      { key: "categories.edit", label: "Edit" },
      { key: "categories.delete", label: "Delete" },
    ],
  },
  {
    label: "Products",
    description: "Manage eyewear catalog, stock, and pricing",
    items: [
      { key: "products.view", label: "View" },
      { key: "products.add", label: "Add" },
      { key: "products.edit", label: "Edit" },
      { key: "products.delete", label: "Delete" },
    ],
  },
  {
    label: "Orders",
    description: "Inspect orders and update fulfillment status",
    items: [
      { key: "orders.view", label: "View" },
      { key: "orders.edit", label: "Edit" },
    ],
  },
  {
    label: "Delivery Partners",
    description: "Manage partners and order assignments",
    items: [
      { key: "delivery.view", label: "View" },
      { key: "delivery.add", label: "Add" },
      { key: "delivery.edit", label: "Edit" },
      { key: "delivery.delete", label: "Delete" },
    ],
  },
  {
    label: "Payments",
    description: "View payment transactions and refunds",
    items: [{ key: "payments.view", label: "Payments View" }],
  },
  {
    label: "Administration",
    description: "Manage sub-admins and system settings",
    items: [
      { key: "subadmins.manage", label: "Sub-admin Management" },
      { key: "settings.access", label: "Settings Access" },
    ],
  },
];

export interface AdminUserRecord {
  id: string;
  username: string;
  name: string;
  email: string;
  avatar: string;
  role: AdminRole;
  roleTitle: string;
  status: "active" | "inactive";
  permissions: PermissionKey[];
  passwordHash: string;
  mustChangePassword: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export type PublicAdminUser = Omit<AdminUserRecord, "passwordHash">;

export interface AdminSessionRecord {
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  status: "active" | "inactive";
  isCollectionTab: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductColorRecord {
  name: string;
  hex: string;
}

export interface ProductRecord {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  originalPrice: number | null;
  stock: number;
  lowStockThreshold: number;
  image: string;
  images: string[];
  rating: number;
  reviews: number;
  sizes: string[];
  defaultSize: string;
  colors: ProductColorRecord[];
  frameShape: string;
  frameMaterial: string;
  badge: string;
  filterTags: string[];
  collectionSlugs: string[];
  imageStyle: "contain" | "cover";
  status: "active" | "inactive";
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export type PaymentStatus = "Successful" | "Pending" | "Failed" | "Refunded";

export const PAYMENT_STATUSES: PaymentStatus[] = [
  "Successful",
  "Pending",
  "Failed",
  "Refunded",
];

export interface OrderItemRecord {
  productId: number;
  name: string;
  image: string;
  price: number;
  quantity: number;
  size: string;
  colorName: string;
  colorHex: string;
}

export interface OrderHistoryEntry {
  status: OrderStatus;
  note: string;
  changedBy: string;
  timestamp: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  items: OrderItemRecord[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  deliveryPartnerId: string | null;
  deliveryNotes: string;
  history: OrderHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryPartnerRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  availability: "available" | "busy" | "offline";
  status: "active" | "inactive";
  vehicleInfo: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  transactionId: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: string;
  gatewayReference: string | null;
  amount: number;
  status: PaymentStatus;
  verifiedByServer: boolean;
  refundReason: string;
  refundedAt: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityRecord {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  entityType:
    | "auth"
    | "category"
    | "product"
    | "order"
    | "delivery"
    | "payment"
    | "subadmin"
    | "settings";
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  title: string;
  message: string;
  type: "order" | "stock" | "payment" | "system";
  read: boolean;
  href: string;
  createdAt: string;
}

export interface StoreSettingsRecord {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  currency: string;
  lowStockDefault: number;
  defaultShippingFee: number;
  freeShippingThreshold: number;
  updatedAt: string;
}

export interface QuickLenseDatabase {
  version: number;
  users: AdminUserRecord[];
  sessions: AdminSessionRecord[];
  categories: CategoryRecord[];
  products: ProductRecord[];
  orders: OrderRecord[];
  deliveryPartners: DeliveryPartnerRecord[];
  payments: PaymentRecord[];
  activities: ActivityRecord[];
  notifications: NotificationRecord[];
  settings: StoreSettingsRecord;
}

export function toPublicAdminUser(user: AdminUserRecord): PublicAdminUser {
  const { passwordHash: _ignored, ...rest } = user;
  void _ignored;
  return rest;
}

export function hasPermission(
  user: Pick<AdminUserRecord, "role" | "status" | "permissions">,
  permission: PermissionKey
): boolean {
  if (user.status !== "active") return false;
  if (user.role === "super_admin") return true;
  return user.permissions.includes(permission);
}
