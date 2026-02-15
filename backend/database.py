"""
RealEstate Database Module
Prisma Client를 사용한 CRUD 예시 코드
"""
from prisma import Prisma
from typing import Optional, List, Any
from contextlib import asynccontextmanager

# Prisma 클라이언트 인스턴스
db = Prisma()


@asynccontextmanager
async def get_db():
    """데이터베이스 연결 컨텍스트 매니저"""
    if not db.is_connected():
        await db.connect()
    try:
        yield db
    finally:
        pass  # 연결 유지 (앱 종료 시 disconnect)


async def connect_db():
    """데이터베이스 연결"""
    if not db.is_connected():
        await db.connect()


async def disconnect_db():
    """데이터베이스 연결 해제"""
    if db.is_connected():
        await db.disconnect()


# ============================================
# Property CRUD
# ============================================

async def create_property(data: dict) -> Any:
    """
    매물 생성
    
    Example:
        property = await create_property({
            "title": "신혼부부 추천 강남 아파트",
            "type": "APARTMENT",
            "priceType": "SALE",
            "deposit": 80000,  # 8억
            "exclusiveArea": 84.5,
            "rooms": 3,
            "bathrooms": 2,
            "parkingType": "SELF",
            "parkingTotal": 500,
            "parkingPerUnit": 1.5,
            "parkingSuvLimit": False,  # SUV 주차 가능
            "address": "서울시 강남구 역삼동 123-45",
            "latitude": 37.5012,
            "longitude": 127.0396,
            "floor": 15,
            "totalFloors": 25,
            "builtYear": 2020,
            "safetyScore": 8.5,
            "sunlightHours": 6.5,
        })
    """
    return await db.property.create(data=data)


async def get_property(property_id: str) -> Optional[Any]:
    """매물 조회 (ID) - 리뷰 및 태그 포함"""
    return await db.property.find_unique(
        where={"id": property_id},
        include={
            "reviews": True,
            "vibeTags": True
        }
    )


async def get_properties(
    skip: int = 0,
    take: int = 20,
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
    max_hazard_index: Optional[float] = None,
) -> List[Any]:
    """
    매물 목록 조회 (필터링)
    
    Example:
        # 신혼부부 조건으로 필터링
        properties = await get_properties(
            price_type="SALE",
            parking_suv_ok=True,
            min_parking_per_unit=1.0,
            min_safety_score=7.0,
            min_sunlight_hours=5.0,
        )
    """
    where = {}
    
    # 기본 필터
    if property_type:
        where["type"] = property_type
    if price_type:
        where["priceType"] = price_type
    if min_rooms:
        where["rooms"] = {"gte": min_rooms}
    
    # 가격 필터 (보증금/매매가)
    if min_deposit is not None or max_deposit is not None:
        where["deposit"] = {}
        if min_deposit is not None:
            where["deposit"]["gte"] = min_deposit
        if max_deposit is not None:
            where["deposit"]["lte"] = max_deposit
    
    # 면적 필터
    if min_area is not None or max_area is not None:
        where["exclusiveArea"] = {}
        if min_area is not None:
            where["exclusiveArea"]["gte"] = min_area
        if max_area is not None:
            where["exclusiveArea"]["lte"] = max_area
    
    # ============================================
    # 신혼부부 핵심 필터
    # ============================================
    
    # 주차 타입 (자주식 선호)
    if parking_type:
        where["parkingType"] = parking_type
    
    # SUV 주차 가능 여부
    if parking_suv_ok is True:
        where["parkingSuvLimit"] = False  # limit이 False면 SUV 가능
    
    # 세대당 주차 대수
    if min_parking_per_unit is not None:
        where["parkingPerUnit"] = {"gte": min_parking_per_unit}
    
    # 안전 점수
    if min_safety_score is not None:
        where["safetyScore"] = {"gte": min_safety_score}
    
    # 일조 시간
    if min_sunlight_hours is not None:
        where["sunlightHours"] = {"gte": min_sunlight_hours}
    
    # 소음 점수 (낮을수록 좋음)
    if max_noise_score is not None:
        where["noiseScore"] = {"lte": max_noise_score}
    
    # 혐오시설 지수 (낮을수록 좋음)
    if max_hazard_index is not None:
        where["hazardIndex"] = {"lte": max_hazard_index}
    
    return await db.property.find_many(
        where=where,
        skip=skip,
        take=take,
        order={"createdAt": "desc"},
        include={"vibeTags": True}
    )


async def update_property(property_id: str, data: dict) -> Optional[Any]:
    """
    매물 수정
    
    Example:
        updated = await update_property("property_id", {
            "deposit": 75000,
            "safetyScore": 9.0,
        })
    """
    return await db.property.update(
        where={"id": property_id},
        data=data
    )


async def delete_property(property_id: str) -> Optional[Any]:
    """매물 삭제"""
    return await db.property.delete(where={"id": property_id})


async def get_newlywed_recommended_properties(
    price_type: Optional[str] = None,
    max_deposit: Optional[int] = None,
    take: int = 10
) -> List[Any]:
    """
    신혼부부 추천 매물 조회
    - 자주식 또는 혼합 주차
    - SUV 주차 가능
    - 세대당 주차 1.0 이상
    - 일조량 5시간 이상
    - 안전점수 7.0 이상
    """
    where = {
        "parkingType": {"in": ["SELF", "MIXED"]},
        "parkingSuvLimit": False,
        "parkingPerUnit": {"gte": 1.0},
        "sunlightHours": {"gte": 5.0},
        "safetyScore": {"gte": 7.0},
    }
    
    if price_type:
        where["priceType"] = price_type
    
    if max_deposit:
        where["deposit"] = {"lte": max_deposit}
    
    return await db.property.find_many(
        where=where,
        take=take,
        order={"safetyScore": "desc"},
        include={"vibeTags": True}
    )


# ============================================
# Review CRUD
# ============================================

async def create_review(data: dict) -> Any:
    """
    리뷰 생성
    
    Example:
        review = await create_review({
            "propertyId": "property_uuid",
            "content": "주차가 정말 편하고 채광이 좋아요. 신혼부부에게 추천!",
            "rating": 5,
            "parkingSent": 1,   # 긍정
            "noiseSent": 0,     # 중립
            "neighborSent": 1,  # 긍정
            "managementSent": 1 # 긍정
        })
    """
    return await db.review.create(data=data)


async def get_reviews_by_property(
    property_id: str,
    skip: int = 0,
    take: int = 20
) -> List[Any]:
    """특정 매물의 리뷰 목록 조회"""
    return await db.review.find_many(
        where={"propertyId": property_id},
        skip=skip,
        take=take,
        order={"createdAt": "desc"}
    )


async def update_review(review_id: str, data: dict) -> Optional[Any]:
    """리뷰 수정"""
    return await db.review.update(
        where={"id": review_id},
        data=data
    )


async def delete_review(review_id: str) -> Optional[Any]:
    """리뷰 삭제"""
    return await db.review.delete(where={"id": review_id})


# ============================================
# PropertyTag CRUD
# ============================================

async def create_property_tag(property_id: str, name: str) -> Any:
    """
    매물 태그 생성
    
    Example:
        tag = await create_property_tag("property_uuid", "역세권")
    """
    return await db.propertytag.create(
        data={
            "propertyId": property_id,
            "name": name
        }
    )


async def get_tags_by_property(property_id: str) -> List[Any]:
    """특정 매물의 태그 목록 조회"""
    return await db.propertytag.find_many(
        where={"propertyId": property_id}
    )


async def delete_property_tag(tag_id: str) -> Optional[Any]:
    """태그 삭제"""
    return await db.propertytag.delete(where={"id": tag_id})


# ============================================
# 통계/분석 쿼리
# ============================================

async def get_property_review_stats(property_id: str) -> dict:
    """매물 리뷰 통계 및 감성 분석 결과"""
    reviews = await db.review.find_many(
        where={"propertyId": property_id}
    )
    
    if not reviews:
        return {
            "totalReviews": 0,
            "averageRating": 0,
            "sentimentSummary": {}
        }
    
    total = len(reviews)
    avg_rating = sum(r.rating for r in reviews) / total
    
    # 감성 점수 집계 (-1: 부정, 0: 중립, 1: 긍정)
    def sentiment_summary(values: List[int]) -> dict:
        positive = sum(1 for v in values if v > 0)
        negative = sum(1 for v in values if v < 0)
        neutral = sum(1 for v in values if v == 0)
        return {
            "positive": positive,
            "negative": negative,
            "neutral": neutral,
            "score": round((positive - negative) / total, 2)
        }
    
    return {
        "totalReviews": total,
        "averageRating": round(avg_rating, 2),
        "sentimentSummary": {
            "parking": sentiment_summary([r.parkingSent for r in reviews]),
            "noise": sentiment_summary([r.noiseSent for r in reviews]),
            "neighbor": sentiment_summary([r.neighborSent for r in reviews]),
            "management": sentiment_summary([r.managementSent for r in reviews]),
        }
    }


async def search_properties_by_tags(
    tags: List[str],
    take: int = 20
) -> List[Any]:
    """태그로 매물 검색 (예: "역세권", "유모차편리")"""
    return await db.property.find_many(
        where={
            "vibeTags": {
                "some": {
                    "name": {"in": tags}
                }
            }
        },
        take=take,
        include={"vibeTags": True}
    )
