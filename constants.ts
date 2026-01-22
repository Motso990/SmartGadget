import { Product, ProductCategory, Review, Sentiment } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'BassBoom X1 Speaker',
    category: ProductCategory.SPEAKER,
    image: 'https://picsum.photos/200/200?random=1',
  },
  {
    id: 'p2',
    name: 'UltraFast Wireless Pad',
    category: ProductCategory.CHARGER,
    image: 'https://picsum.photos/200/200?random=2',
  },
  {
    id: 'p3',
    name: 'PowerCore 20000mAh',
    category: ProductCategory.POWER_BANK,
    image: 'https://picsum.photos/200/200?random=3',
  },
  {
    id: 'p4',
    name: 'Durable Braided USB-C',
    category: ProductCategory.CHARGER,
    image: 'https://picsum.photos/200/200?random=4',
  },
  {
    id: 'p5',
    name: 'SurroundSound Pro',
    category: ProductCategory.SPEAKER,
    image: 'https://picsum.photos/200/200?random=5',
  },
];

const generateRandomDate = (start: Date, end: Date) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString();
};

export const MOCK_REVIEWS: Review[] = [
  {
    id: 'r1',
    productId: 'p1',
    productName: 'BassBoom X1 Speaker',
    category: ProductCategory.SPEAKER,
    customerName: 'Alice Johnson',
    text: 'The bass is incredible on this thing! Battery life is a bit shorter than expected though.',
    date: generateRandomDate(new Date(2023, 10, 1), new Date()),
    sentiment: Sentiment.POSITIVE,
    sentimentScore: 8,
    keywords: ['bass', 'battery life', 'incredible'],
  },
  {
    id: 'r2',
    productId: 'p2',
    productName: 'UltraFast Wireless Pad',
    category: ProductCategory.CHARGER,
    customerName: 'Bob Smith',
    text: 'Stopped working after two weeks. Very disappointed with the build quality.',
    date: generateRandomDate(new Date(2023, 10, 1), new Date()),
    sentiment: Sentiment.NEGATIVE,
    sentimentScore: 2,
    keywords: ['stopped working', 'disappointed', 'build quality'],
  },
  {
    id: 'r3',
    productId: 'p3',
    productName: 'PowerCore 20000mAh',
    category: ProductCategory.POWER_BANK,
    customerName: 'Charlie Davis',
    text: 'Solid power bank. Charges my phone 4 times easily. A bit heavy to carry around.',
    date: generateRandomDate(new Date(2023, 10, 1), new Date()),
    sentiment: Sentiment.POSITIVE,
    sentimentScore: 9,
    keywords: ['solid', 'heavy', 'charges well'],
  },
  {
    id: 'r4',
    productId: 'p4',
    productName: 'Durable Braided USB-C',
    category: ProductCategory.CHARGER,
    customerName: 'Diana Prince',
    text: 'It is just a cable. Works fine.',
    date: generateRandomDate(new Date(2023, 10, 1), new Date()),
    sentiment: Sentiment.NEUTRAL,
    sentimentScore: 5,
    keywords: ['works fine', 'cable'],
  },
  {
    id: 'r5',
    productId: 'p1',
    productName: 'BassBoom X1 Speaker',
    category: ProductCategory.SPEAKER,
    customerName: 'Evan Wright',
    text: 'Terrible sound quality at high volumes. It distorts badly.',
    date: generateRandomDate(new Date(2023, 10, 1), new Date()),
    sentiment: Sentiment.NEGATIVE,
    sentimentScore: 3,
    keywords: ['sound quality', 'distorts', 'terrible'],
  },
];