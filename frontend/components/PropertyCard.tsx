"use client";

import Link from "next/link";
import type { Property } from "@/types";
import {
  formatPrice,
  formatArea,
  getParkingTypeLabel,
  getPropertyTypeLabel,
  getPriceTypeLabel,
} from "@/lib/api";
import { cn } from "@/lib/utils";

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const {
    id,
    title,
    type,
    priceType,
    deposit,
    monthlyRent,
    exclusiveArea,
    rooms,
    bathrooms,
    address,
    floor,
    totalFloors,
    parkingType,
    parkingPerUnit,
    parkingSuvLimit,
    safetyScore,
    sunlightHours,
    noiseScore,
    vibeTags,
  } = property;

  return (
    <Link href={`/properties/${id}`}>
      <div className="group relative rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/50 hover:shadow-lg">
        {/* 상단 배지 */}
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
            {getPropertyTypeLabel(type)}
          </span>
          <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
            {getPriceTypeLabel(priceType)}
          </span>
          {!parkingSuvLimit && (
            <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
              SUV 주차 OK
            </span>
          )}
        </div>

        {/* 제목 */}
        <h3 className="font-semibold text-lg mb-1 group-hover:text-primary transition-colors line-clamp-1">
          {title}
        </h3>

        {/* 주소 */}
        <p className="text-sm text-muted-foreground mb-3 line-clamp-1">
          {address}
        </p>

        {/* 가격 */}
        <div className="mb-4">
          <span className="text-2xl font-bold text-primary">
            {formatPrice(deposit)}
          </span>
          {priceType === "MONTHLY" && monthlyRent && (
            <span className="text-lg text-muted-foreground ml-1">
              / {monthlyRent.toLocaleString()}만
            </span>
          )}
        </div>

        {/* 상세 정보 */}
        <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-1">
            <span className="text-foreground font-medium">{formatArea(exclusiveArea)}</span>
          </div>
          <div>
            {rooms}룸 / {bathrooms}욕실
          </div>
          <div>
            {floor}/{totalFloors}층
          </div>
          <div>
            {getParkingTypeLabel(parkingType)} ({parkingPerUnit}대)
          </div>
        </div>

        {/* 신혼부부 점수 */}
        <div className="flex items-center gap-3 pt-3 border-t border-border">
          {safetyScore && (
            <ScoreBadge
              label="안전"
              score={safetyScore}
              maxScore={10}
              colorClass="bg-blue-500"
            />
          )}
          {sunlightHours && (
            <ScoreBadge
              label="채광"
              score={sunlightHours}
              maxScore={12}
              colorClass="bg-yellow-500"
              suffix="h"
            />
          )}
          {noiseScore !== undefined && (
            <ScoreBadge
              label="소음"
              score={10 - noiseScore}
              maxScore={10}
              colorClass="bg-green-500"
              inverse
            />
          )}
        </div>

        {/* 태그 */}
        {vibeTags && vibeTags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {vibeTags.slice(0, 3).map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
              >
                #{tag.name}
              </span>
            ))}
            {vibeTags.length > 3 && (
              <span className="text-xs text-muted-foreground">
                +{vibeTags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}

// 점수 배지 컴포넌트
function ScoreBadge({
  label,
  score,
  maxScore,
  colorClass,
  suffix = "",
  inverse = false,
}: {
  label: string;
  score: number;
  maxScore: number;
  colorClass: string;
  suffix?: string;
  inverse?: boolean;
}) {
  const percentage = Math.min((score / maxScore) * 100, 100);
  const displayScore = inverse ? score : score;

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="flex items-center gap-1">
        <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className={cn("h-full rounded-full", colorClass)}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className="text-xs font-medium">
          {displayScore.toFixed(1)}
          {suffix}
        </span>
      </div>
    </div>
  );
}
