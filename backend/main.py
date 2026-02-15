from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from typing import Optional, List
from pydantic import BaseModel

from database import (
    connect_db,
    disconnect_db,
    create_property,
    get_property,
    get_properties,
    update_property,
    delete_property,
    get_newlywed_recommended_properties,
    create_review,
    get_reviews_by_property,
    get_property_review_stats,
    create_property_tag,
    search_properties_by_tags,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """앱 시작/종료 시 데이터베이스 연결 관리"""
    await connect_db()
    yield
    await disconnect_db()


app = FastAPI(
    title="RealEstate API",
    description="신혼부부를 위한 부동산 서비스 백엔드 API",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 프로덕션에서는 특정 도메인으로 제한하세요
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================
# Pydantic 스키마
# ============================================

class PropertyCreate(BaseModel):
    title: str
    type: str  # APARTMENT, OFFICETEL, VILLA
    priceType: str  # SALE, JEONSE, MONTHLY
    deposit: int  # 매매가 또는 보증금 (만원)
    monthlyRent: Optional[int] = None
    exclusiveArea: float  # 전용면적 (m2)
    rooms: int
    bathrooms: int
    # 주차 정보
    parkingType: str  # SELF, MECHANICAL, MIXED
    parkingTotal: int
    parkingPerUnit: float
    parkingSuvLimit: bool = False
    # 위치 정보
    address: str
    latitude: float
    longitude: float
    floor: int
    totalFloors: int
    hasElevator: bool = True
    builtYear: int
    # AI 분석 데이터 (선택)
    safetyScore: Optional[float] = None
    noiseScore: Optional[float] = None
    sunlightHours: Optional[float] = None
    hazardIndex: Optional[float] = None


class PropertyUpdate(BaseModel):
    title: Optional[str] = None
    deposit: Optional[int] = None
    monthlyRent: Optional[int] = None
    parkingSuvLimit: Optional[bool] = None
    safetyScore: Optional[float] = None
    noiseScore: Optional[float] = None
    sunlightHours: Optional[float] = None
    hazardIndex: Optional[float] = None


class ReviewCreate(BaseModel):
    propertyId: str
    content: str
    rating: int  # 1-5
    # AI 감성 분석 점수 (-1: 부정, 0: 중립, 1: 긍정)
    parkingSent: int = 0
    noiseSent: int = 0
    neighborSent: int = 0
    managementSent: int = 0


class TagCreate(BaseModel):
    name: str  # 예: "역세권", "평지", "유모차편리"


# ============================================
# API 엔드포인트
# ============================================

@app.get("/api")
async def root():
    """API 루트 엔드포인트"""
    return {"message": "RealEstate API에 오신 것을 환영합니다!"}


@app.get("/api/health")
async def health_check():
    """헬스 체크 엔드포인트"""
    return {"status": "healthy"}


# ============================================
# Property 엔드포인트
# ============================================

@app.post("/api/properties")
async def api_create_property(data: PropertyCreate):
    """매물 생성"""
    property = await create_property(data.model_dump(exclude_none=True))
    return {"success": True, "data": property}


@app.get("/api/properties")
async def api_get_properties(
    skip: int = Query(0, ge=0),
    take: int = Query(20, ge=1, le=100),
    property_type: Optional[str] = None,
    price_type: Optional[str] = None,
    min_deposit: Optional[int] = None,
    max_deposit: Optional[int] = None,
    min_area: Optional[float] = None,
    max_area: Optional[float] = None,
    min_rooms: Optional[int] = None,
    # 신혼부부 핵심 필터
    parking_type: Optional[str] = None,
    parking_suv_ok: Optional[bool] = None,
    min_parking_per_unit: Optional[float] = None,
    min_safety_score: Optional[float] = None,
    min_sunlight_hours: Optional[float] = None,
    max_noise_score: Optional[float] = None,
):
    """
    매물 목록 조회 (필터링 지원)
    
    신혼부부 필터:
    - parking_suv_ok: SUV 주차 가능 여부
    - min_parking_per_unit: 최소 세대당 주차 대수
    - min_safety_score: 최소 안전 점수 (0-10)
    - min_sunlight_hours: 최소 일조 시간
    - max_noise_score: 최대 소음 점수 (낮을수록 좋음)
    """
    properties = await get_properties(
        skip=skip,
        take=take,
        property_type=property_type,
        price_type=price_type,
        min_deposit=min_deposit,
        max_deposit=max_deposit,
        min_area=min_area,
        max_area=max_area,
        min_rooms=min_rooms,
        parking_type=parking_type,
        parking_suv_ok=parking_suv_ok,
        min_parking_per_unit=min_parking_per_unit,
        min_safety_score=min_safety_score,
        min_sunlight_hours=min_sunlight_hours,
        max_noise_score=max_noise_score,
    )
    return {"success": True, "data": properties, "count": len(properties)}


@app.get("/api/properties/newlywed-recommended")
async def api_get_newlywed_recommended(
    price_type: Optional[str] = None,
    max_deposit: Optional[int] = None,
    take: int = Query(10, ge=1, le=50),
):
    """
    신혼부부 추천 매물 조회
    
    추천 조건:
    - 자주식/혼합 주차
    - SUV 주차 가능
    - 세대당 주차 1.0대 이상
    - 일조량 5시간 이상
    - 안전점수 7.0 이상
    """
    properties = await get_newlywed_recommended_properties(
        price_type=price_type,
        max_deposit=max_deposit,
        take=take
    )
    return {"success": True, "data": properties}


@app.get("/api/properties/search-by-tags")
async def api_search_by_tags(
    tags: str = Query(..., description="쉼표로 구분된 태그 (예: 역세권,유모차편리)"),
    take: int = Query(20, ge=1, le=100),
):
    """태그로 매물 검색"""
    tag_list = [t.strip() for t in tags.split(",")]
    properties = await search_properties_by_tags(tags=tag_list, take=take)
    return {"success": True, "data": properties}


@app.get("/api/properties/{property_id}")
async def api_get_property(property_id: str):
    """매물 상세 조회 (리뷰, 태그 포함)"""
    property = await get_property(property_id)
    if not property:
        raise HTTPException(status_code=404, detail="매물을 찾을 수 없습니다")
    return {"success": True, "data": property}


@app.patch("/api/properties/{property_id}")
async def api_update_property(property_id: str, data: PropertyUpdate):
    """매물 수정"""
    property = await update_property(
        property_id, 
        data.model_dump(exclude_none=True)
    )
    if not property:
        raise HTTPException(status_code=404, detail="매물을 찾을 수 없습니다")
    return {"success": True, "data": property}


@app.delete("/api/properties/{property_id}")
async def api_delete_property(property_id: str):
    """매물 삭제"""
    property = await delete_property(property_id)
    if not property:
        raise HTTPException(status_code=404, detail="매물을 찾을 수 없습니다")
    return {"success": True, "message": "매물이 삭제되었습니다"}


@app.get("/api/properties/{property_id}/stats")
async def api_get_property_stats(property_id: str):
    """매물 리뷰 통계 및 감성 분석 결과"""
    stats = await get_property_review_stats(property_id)
    return {"success": True, "data": stats}


# ============================================
# Review 엔드포인트
# ============================================

@app.post("/api/reviews")
async def api_create_review(data: ReviewCreate):
    """리뷰 생성"""
    review = await create_review(data.model_dump(exclude_none=True))
    return {"success": True, "data": review}


@app.get("/api/properties/{property_id}/reviews")
async def api_get_reviews(
    property_id: str,
    skip: int = Query(0, ge=0),
    take: int = Query(20, ge=1, le=100),
):
    """특정 매물의 리뷰 목록 조회"""
    reviews = await get_reviews_by_property(property_id, skip=skip, take=take)
    return {"success": True, "data": reviews, "count": len(reviews)}


# ============================================
# Tag 엔드포인트
# ============================================

@app.post("/api/properties/{property_id}/tags")
async def api_create_tag(property_id: str, data: TagCreate):
    """매물에 태그 추가"""
    tag = await create_property_tag(property_id, data.name)
    return {"success": True, "data": tag}


# Vercel 서버리스 함수를 위한 핸들러
handler = app
