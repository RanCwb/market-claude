// ============================================================
// ENUMS
// ============================================================

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  STORE_OWNER = 'STORE_OWNER',
  STORE_STAFF = 'STORE_STAFF',
  CUSTOMER = 'CUSTOMER',
}

export enum StoreStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING = 'PENDING',
}

export enum ProductStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
  DRAFT = 'DRAFT',
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export enum PostStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
  REJECTED = 'REJECTED',
}

export enum NotificationType {
  ORDER = 'ORDER',
  CHAT = 'CHAT',
  REVIEW = 'REVIEW',
  PROMOTION = 'PROMOTION',
  SYSTEM = 'SYSTEM',
}

// ============================================================
// INTERFACES
// ============================================================

export interface IUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IStore {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  banner?: string;
  status: StoreStatus;
  ownerId: string;
  rating: number;
  totalReviews: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProduct {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  comparePrice?: number;
  stock: number;
  status: ProductStatus;
  storeId: string;
  categoryId: string;
  images: IProductImage[];
  rating: number;
  totalReviews: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProductImage {
  id: string;
  url: string;
  alt?: string;
  isPrimary: boolean;
  order: number;
}

export interface ICategory {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  parentId?: string;
  children?: ICategory[];
}

export interface IOrder {
  id: string;
  customerId: string;
  storeId: string;
  status: OrderStatus;
  total: number;
  items: IOrderItem[];
  address: IAddress;
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  product?: IProduct;
}

export interface IAddress {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface IConversation {
  id: string;
  customerId: string;
  storeId: string;
  lastMessage?: IMessage;
  unreadCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  isRead: boolean;
  createdAt: Date;
}

export interface IReview {
  id: string;
  customerId: string;
  productId: string;
  rating: number;
  comment?: string;
  createdAt: Date;
}

export interface INotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  data?: Record<string, unknown>;
  createdAt: Date;
}

export interface IPost {
  id: string;
  storeId: string;
  title: string;
  content: string;
  image?: string;
  status: PostStatus;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICart {
  id: string;
  customerId: string;
  items: ICartItem[];
  total: number;
}

export interface ICartItem {
  id: string;
  productId: string;
  quantity: number;
  product?: IProduct;
}

// ============================================================
// API RESPONSE TYPES
// ============================================================

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: IUser;
  tokens: AuthTokens;
}

// ============================================================
// SOCKET EVENTS
// ============================================================

export enum SocketEvent {
  JOIN_CONVERSATION = 'join_conversation',
  LEAVE_CONVERSATION = 'leave_conversation',
  SEND_MESSAGE = 'send_message',
  RECEIVE_MESSAGE = 'receive_message',
  TYPING_START = 'typing_start',
  TYPING_STOP = 'typing_stop',
  MESSAGE_READ = 'message_read',
  NOTIFICATION = 'notification',
}
