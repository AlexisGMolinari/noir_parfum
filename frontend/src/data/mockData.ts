// Mock Data for Óptica Antúnez E-commerce

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon?: string;
  image?: string;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo?: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice?: number;
  discountPercentage?: number;
  categoryId: number;
  brandId: number;
  images: string[];
  colors: string[];
  stock: number;
  featured: boolean;
  rating: number;
  reviewsCount: number;
  sku: string;
}

export interface Review {
  id: number;
  productId: number;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'customer';
}

export interface Order {
  id: number;
  userId: number;
  products: { productId: number; quantity: number; price: number }[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  date: string;
}

export interface WhatsAppQuery {
  id: number;
  customerName: string;
  phone: string;
  message: string;
  status: 'pending' | 'responded' | 'closed';
  date: string;
  productId?: number;
}

// Categories
export const categories: Category[] = [
  { id: 1, name: 'Anteojos de Sol', slug: 'anteojos-sol', icon: '🕶️' },
  { id: 2, name: 'Anteojos Recetados', slug: 'anteojos-recetados', icon: '👓' },
  { id: 3, name: 'Lentes de Contacto', slug: 'lentes-contacto', icon: '👁️' },
  { id: 4, name: 'Deportivos', slug: 'deportivos', icon: '⚽' },
  { id: 5, name: 'Infantiles', slug: 'infantiles', icon: '👶' },
  { id: 6, name: 'Accesorios', slug: 'accesorios', icon: '🎒' },
];

// Brands
export const brands: Brand[] = [
  { id: 1, name: 'Ray-Ban', slug: 'ray-ban' },
  { id: 2, name: 'Oakley', slug: 'oakley' },
  { id: 3, name: 'Vogue', slug: 'vogue' },
  { id: 4, name: 'Arnette', slug: 'arnette' },
  { id: 5, name: 'Prada', slug: 'prada' },
  { id: 6, name: 'Gucci', slug: 'gucci' },
  { id: 7, name: 'Carolina Herrera', slug: 'carolina-herrera' },
  { id: 8, name: 'Tommy Hilfiger', slug: 'tommy-hilfiger' },
];

// Products
export const products: Product[] = [
  {
    id: 1,
    name: 'Lentes de Harry Potter',
    slug: 'ray-ban-wayfarer-classic',
    description: 'El icónico diseño Wayfarer de Ray-Ban combina estilo atemporal con protección UV superior. Perfectos para cualquier ocasión.',
    price: 15999,
    discountPrice: 12799,
    discountPercentage: 20,
    categoryId: 1,
    brandId: 1,
    images: ['https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800', 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800'],
    colors: ['Negro', 'Marrón', 'Azul'],
    stock: 15,
    featured: true,
    rating: 4.8,
    reviewsCount: 124,
    sku: 'RB-WAY-001',
  },
  {
    id: 2,
    name: 'Oakley Holbrook',
    slug: 'oakley-holbrook',
    description: 'Diseño deportivo con lentes polarizadas de alta calidad. Ideales para actividades al aire libre.',
    price: 18500,
    discountPrice: 14800,
    discountPercentage: 20,
    categoryId: 1,
    brandId: 2,
    images: ['https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=800'],
    colors: ['Negro', 'Gris', 'Verde'],
    stock: 8,
    featured: true,
    rating: 4.9,
    reviewsCount: 89,
    sku: 'OAK-HOL-002',
  },
  {
    id: 3,
    name: 'Vogue VO5211S',
    slug: 'vogue-vo5211s',
    description: 'Elegancia femenina con montura ultraligera. Diseño sofisticado para el día a día.',
    price: 12900,
    discountPrice: 9675,
    discountPercentage: 25,
    categoryId: 1,
    brandId: 3,
    images: ['https://images.unsplash.com/photo-1577803645773-f96470509666?w=800'],
    colors: ['Rosa', 'Negro', 'Dorado'],
    stock: 12,
    featured: true,
    rating: 4.6,
    reviewsCount: 56,
    sku: 'VOG-521-003',
  },
  {
    id: 4,
    name: 'Arnette Witch Doctor',
    slug: 'arnette-witch-doctor',
    description: 'Estilo urbano y deportivo. Perfectos para skateboarding y deportes extremos.',
    price: 8900,
    discountPrice: 7120,
    discountPercentage: 20,
    categoryId: 4,
    brandId: 4,
    images: ['https://images.unsplash.com/photo-1508296695146-257a814070b4?w=800'],
    colors: ['Negro', 'Azul'],
    stock: 20,
    featured: false,
    rating: 4.5,
    reviewsCount: 34,
    sku: 'ARN-WIT-004',
  },
  {
    id: 5,
    name: 'Prada PR 17WS',
    slug: 'prada-pr-17ws',
    description: 'Lujo italiano en cada detalle. Montura de acetato premium con logo distintivo.',
    price: 28900,
    discountPrice: 23120,
    discountPercentage: 20,
    categoryId: 1,
    brandId: 5,
    images: ['https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800'],
    colors: ['Negro', 'Marrón Tortuga'],
    stock: 5,
    featured: true,
    rating: 4.9,
    reviewsCount: 78,
    sku: 'PRA-17W-005',
  },
  {
    id: 6,
    name: 'Ray-Ban Aviator',
    slug: 'ray-ban-aviator',
    description: 'El clásico aviador que nunca pasa de moda. Lentes de cristal con protección UV400.',
    price: 17500,
    categoryId: 1,
    brandId: 1,
    images: ['https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=800'],
    colors: ['Dorado', 'Plateado'],
    stock: 18,
    featured: true,
    rating: 4.7,
    reviewsCount: 156,
    sku: 'RB-AVI-006',
  },
  {
    id: 7,
    name: 'Oakley Radar EV',
    slug: 'oakley-radar-ev',
    description: 'Tecnología Prizm para máximo rendimiento deportivo. Diseño aerodinámico.',
    price: 22000,
    categoryId: 4,
    brandId: 2,
    images: ['https://images.unsplash.com/photo-1590076215549-c5c60d8dd80d?w=800'],
    colors: ['Negro', 'Rojo', 'Azul'],
    stock: 10,
    featured: false,
    rating: 4.8,
    reviewsCount: 92,
    sku: 'OAK-RAD-007',
  },
  {
    id: 8,
    name: 'Gucci GG0061S',
    slug: 'gucci-gg0061s',
    description: 'Diseño oversized de lujo. Montura de acetato con logo GG en las patillas.',
    price: 32000,
    discountPrice: 25600,
    discountPercentage: 20,
    categoryId: 1,
    brandId: 6,
    images: ['https://images.unsplash.com/photo-1556306535-0f09a537f0a3?w=800'],
    colors: ['Negro', 'Marrón', 'Rojo'],
    stock: 4,
    featured: true,
    rating: 4.9,
    reviewsCount: 67,
    sku: 'GUC-006-008',
  },
  {
    id: 9,
    name: 'Tommy Hilfiger TH 1556/S',
    slug: 'tommy-hilfiger-th-1556s',
    description: 'Estilo americano clásico. Montura ligera y cómoda para uso diario.',
    price: 9500,
    categoryId: 2,
    brandId: 8,
    images: ['https://images.unsplash.com/photo-1542728928-1413d1894ed1?w=800'],
    colors: ['Negro', 'Azul'],
    stock: 25,
    featured: false,
    rating: 4.4,
    reviewsCount: 43,
    sku: 'TOM-155-009',
  },
  {
    id: 10,
    name: 'Anteojos Infantiles Flexibles',
    slug: 'anteojos-infantiles-flexibles',
    description: 'Diseño resistente y flexible para niños. Material hipoalergénico y seguro.',
    price: 6500,
    discountPrice: 5200,
    discountPercentage: 20,
    categoryId: 5,
    brandId: 3,
    images: ['https://images.unsplash.com/photo-1622445275576-721325763afe?w=800'],
    colors: ['Rojo', 'Azul', 'Rosa'],
    stock: 30,
    featured: false,
    rating: 4.7,
    reviewsCount: 112,
    sku: 'INF-FLE-010',
  },
];

// Reviews
export const reviews: Review[] = [
  {
    id: 1,
    productId: 1,
    userName: 'María González',
    rating: 5,
    comment: 'Excelente calidad, tal como se describe. Los uso todos los días.',
    date: '2026-05-15',
  },
  {
    id: 2,
    productId: 1,
    userName: 'Carlos Rodríguez',
    rating: 4,
    comment: 'Muy buenos, aunque esperaba que fueran un poco más grandes.',
    date: '2026-05-10',
  },
  {
    id: 3,
    productId: 2,
    userName: 'Ana Martínez',
    rating: 5,
    comment: 'Perfectos para correr. Las lentes polarizadas son increíbles.',
    date: '2026-05-08',
  },
];

// WhatsApp Queries
export const whatsappQueries: WhatsAppQuery[] = [
  {
    id: 1,
    customerName: 'Juan Pérez',
    phone: '+54 9 11 1234-5678',
    message: '¿Tienen stock del Ray-Ban Wayfarer en color negro?',
    status: 'pending',
    date: '2026-05-22 10:30',
    productId: 1,
  },
  {
    id: 2,
    customerName: 'Laura Gómez',
    phone: '+54 9 11 8765-4321',
    message: 'Quiero saber si hacen envíos al interior',
    status: 'responded',
    date: '2026-05-22 09:15',
  },
  {
    id: 3,
    customerName: 'Roberto Silva',
    phone: '+54 9 11 5555-6666',
    message: '¿Cuál es el precio del Oakley Holbrook con descuento?',
    status: 'pending',
    date: '2026-05-22 08:45',
    productId: 2,
  },
];

// Sales Analytics Mock Data
export interface SalesData {
  month: string;
  ventas: number;
  ingresos: number;
}

export const salesAnalytics: SalesData[] = [
  { month: 'Ene', ventas: 45, ingresos: 580000 },
  { month: 'Feb', ventas: 52, ingresos: 670000 },
  { month: 'Mar', ventas: 48, ingresos: 620000 },
  { month: 'Abr', ventas: 61, ingresos: 790000 },
  { month: 'May', ventas: 55, ingresos: 710000 },
];

export interface ProductSalesRanking {
  productName: string;
  sales: number;
  revenue: number;
}

export const topProducts: ProductSalesRanking[] = [
  { productName: 'Ray-Ban Wayfarer', sales: 45, revenue: 575550 },
  { productName: 'Oakley Holbrook', sales: 38, revenue: 562400 },
  { productName: 'Prada PR 17WS', sales: 22, revenue: 508640 },
  { productName: 'Gucci GG0061S', sales: 18, revenue: 460800 },
  { productName: 'Ray-Ban Aviator', sales: 35, revenue: 612500 },
];

// Dashboard Metrics
export interface DashboardMetrics {
  totalSales: number;
  todaySales: number;
  lowStock: number;
  pendingOrders: number;
  totalRevenue: number;
  pendingQueries: number;
}

export const dashboardMetrics: DashboardMetrics = {
  totalSales: 261,
  todaySales: 8,
  lowStock: 5,
  pendingOrders: 12,
  totalRevenue: 3370000,
  pendingQueries: 2,
};
