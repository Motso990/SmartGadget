export enum ProductCategory {
  SPEAKER = 'Speaker Boxes',
  CHARGER = 'Cables/Wireless Charger',
  POWER_BANK = 'Power Banks',
}

export enum Sentiment {
  POSITIVE = 'Positive',
  NEGATIVE = 'Negative',
  NEUTRAL = 'Neutral',
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  customerName: string;
  text: string;
  date: string; // ISO String
  sentiment: Sentiment;
  sentimentScore: number; // 1-10
  keywords: string[];
  image?: string; // Data URL for the uploaded image
  imageAnalysis?: string; // AI explanation of the image
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  image: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: Date;
}

export interface DailyStats {
  date: string;
  count: number;
  avgSentiment: number;
}