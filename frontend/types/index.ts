// Property 관련 타입
export type PropertyType = "APARTMENT" | "OFFICETEL" | "VILLA";
export type PriceType = "SALE" | "JEONSE" | "MONTHLY";
export type ParkingType = "SELF" | "MECHANICAL" | "MIXED";

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  priceType: PriceType;
  deposit: number; // 매매가 또는 보증금 (만원)
  monthlyRent?: number;
  exclusiveArea: number; // 전용면적 (m²)
  rooms: number;
  bathrooms: number;

  // 주차 정보
  parkingType: ParkingType;
  parkingTotal: number;
  parkingPerUnit: number;
  parkingSuvLimit: boolean;

  // 위치 정보
  address: string;
  latitude: number;
  longitude: number;
  floor: number;
  totalFloors: number;
  hasElevator: boolean;
  builtYear: number;

  // AI 분석 데이터
  safetyScore?: number;
  noiseScore?: number;
  sunlightHours?: number;
  hazardIndex?: number;

  // 관계
  reviews?: Review[];
  vibeTags?: PropertyTag[];

  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  propertyId: string;
  content: string;
  rating: number;

  // AI 감성 분석 점수 (-1: 부정, 0: 중립, 1: 긍정)
  parkingSent: number;
  noiseSent: number;
  neighborSent: number;
  managementSent: number;

  createdAt: string;
}

export interface PropertyTag {
  id: string;
  name: string;
  propertyId: string;
}

// API 응답 타입
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  count?: number;
  message?: string;
}

// 필터 타입
export interface PropertyFilters {
  propertyType?: PropertyType;
  priceType?: PriceType;
  minDeposit?: number;
  maxDeposit?: number;
  minArea?: number;
  maxArea?: number;
  minRooms?: number;
  // 신혼부부 필터
  parkingType?: ParkingType;
  parkingSuvOk?: boolean;
  minParkingPerUnit?: number;
  minSafetyScore?: number;
  minSunlightHours?: number;
  maxNoiseScore?: number;
}

// 리뷰 통계 타입
export interface ReviewStats {
  totalReviews: number;
  averageRating: number;
  sentimentSummary: {
    parking: SentimentScore;
    noise: SentimentScore;
    neighbor: SentimentScore;
    management: SentimentScore;
  };
}

export interface SentimentScore {
  positive: number;
  negative: number;
  neutral: number;
  score: number;
}
