import type {
  Property,
  Review,
  PropertyTag,
  ApiResponse,
  PropertyFilters,
  ReviewStats,
} from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// 공통 fetch 함수
async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!res.ok) {
    throw new Error(`API Error: ${res.status}`);
  }

  return res.json();
}

// ============================================
// Property API
// ============================================

export async function getProperties(
  filters?: PropertyFilters,
  skip = 0,
  take = 20
): Promise<ApiResponse<Property[]>> {
  const params = new URLSearchParams();
  params.set("skip", String(skip));
  params.set("take", String(take));

  if (filters) {
    if (filters.propertyType) params.set("property_type", filters.propertyType);
    if (filters.priceType) params.set("price_type", filters.priceType);
    if (filters.minDeposit) params.set("min_deposit", String(filters.minDeposit));
    if (filters.maxDeposit) params.set("max_deposit", String(filters.maxDeposit));
    if (filters.minArea) params.set("min_area", String(filters.minArea));
    if (filters.maxArea) params.set("max_area", String(filters.maxArea));
    if (filters.minRooms) params.set("min_rooms", String(filters.minRooms));
    // 신혼부부 필터
    if (filters.parkingSuvOk !== undefined)
      params.set("parking_suv_ok", String(filters.parkingSuvOk));
    if (filters.minParkingPerUnit)
      params.set("min_parking_per_unit", String(filters.minParkingPerUnit));
    if (filters.minSafetyScore)
      params.set("min_safety_score", String(filters.minSafetyScore));
    if (filters.minSunlightHours)
      params.set("min_sunlight_hours", String(filters.minSunlightHours));
    if (filters.maxNoiseScore)
      params.set("max_noise_score", String(filters.maxNoiseScore));
  }

  return fetchApi(`/api/properties?${params.toString()}`);
}

export async function getProperty(id: string): Promise<ApiResponse<Property>> {
  return fetchApi(`/api/properties/${id}`);
}

export async function getNewlywedRecommended(
  priceType?: string,
  maxDeposit?: number,
  take = 10
): Promise<ApiResponse<Property[]>> {
  const params = new URLSearchParams();
  params.set("take", String(take));
  if (priceType) params.set("price_type", priceType);
  if (maxDeposit) params.set("max_deposit", String(maxDeposit));

  return fetchApi(`/api/properties/newlywed-recommended?${params.toString()}`);
}

export async function createProperty(
  data: Partial<Property>
): Promise<ApiResponse<Property>> {
  return fetchApi("/api/properties", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateProperty(
  id: string,
  data: Partial<Property>
): Promise<ApiResponse<Property>> {
  return fetchApi(`/api/properties/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteProperty(
  id: string
): Promise<ApiResponse<{ message: string }>> {
  return fetchApi(`/api/properties/${id}`, {
    method: "DELETE",
  });
}

export async function getPropertyStats(
  id: string
): Promise<ApiResponse<ReviewStats>> {
  return fetchApi(`/api/properties/${id}/stats`);
}

// ============================================
// Review API
// ============================================

export async function getReviews(
  propertyId: string,
  skip = 0,
  take = 20
): Promise<ApiResponse<Review[]>> {
  const params = new URLSearchParams();
  params.set("skip", String(skip));
  params.set("take", String(take));

  return fetchApi(`/api/properties/${propertyId}/reviews?${params.toString()}`);
}

export async function createReview(
  data: Partial<Review>
): Promise<ApiResponse<Review>> {
  return fetchApi("/api/reviews", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// ============================================
// Tag API
// ============================================

export async function createTag(
  propertyId: string,
  name: string
): Promise<ApiResponse<PropertyTag>> {
  return fetchApi(`/api/properties/${propertyId}/tags`, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export async function searchByTags(
  tags: string[],
  take = 20
): Promise<ApiResponse<Property[]>> {
  const params = new URLSearchParams();
  params.set("tags", tags.join(","));
  params.set("take", String(take));

  return fetchApi(`/api/properties/search-by-tags?${params.toString()}`);
}

// ============================================
// 유틸리티 함수
// ============================================

export function formatPrice(price: number): string {
  if (price >= 10000) {
    const uk = Math.floor(price / 10000);
    const man = price % 10000;
    return man > 0 ? `${uk}억 ${man.toLocaleString()}만원` : `${uk}억`;
  }
  return `${price.toLocaleString()}만원`;
}

export function formatArea(area: number): string {
  const pyeong = Math.round(area * 0.3025 * 10) / 10;
  return `${area}㎡ (${pyeong}평)`;
}

export function getParkingTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    SELF: "자주식",
    MECHANICAL: "기계식",
    MIXED: "혼합",
  };
  return labels[type] || type;
}

export function getPropertyTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    APARTMENT: "아파트",
    OFFICETEL: "오피스텔",
    VILLA: "빌라",
  };
  return labels[type] || type;
}

export function getPriceTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    SALE: "매매",
    JEONSE: "전세",
    MONTHLY: "월세",
  };
  return labels[type] || type;
}
