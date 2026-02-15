"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  getProperty,
  getPropertyStats,
  formatPrice,
  formatArea,
  getParkingTypeLabel,
  getPropertyTypeLabel,
  getPriceTypeLabel,
} from "@/lib/api";
import type { Property, ReviewStats } from "@/types";

export default function PropertyDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [property, setProperty] = useState<Property | null>(null);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      setLoading(true);
      try {
        const [propRes, statsRes] = await Promise.all([
          getProperty(id),
          getPropertyStats(id),
        ]);
        setProperty(propRes.data);
        setStats(statsRes.data);
      } catch (err) {
        setError("매물 정보를 불러오는데 실패했습니다.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">{error || "매물을 찾을 수 없습니다."}</p>
          <Link href="/">
            <Button>목록으로 돌아가기</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      {/* 헤더 */}
      <div className="border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← 목록으로 돌아가기
          </Link>
        </div>
      </div>

      {/* 매물 정보 */}
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* 상단 정보 */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              {getPropertyTypeLabel(property.type)}
            </span>
            <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground">
              {getPriceTypeLabel(property.priceType)}
            </span>
            {!property.parkingSuvLimit && (
              <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                SUV 주차 가능
              </span>
            )}
          </div>

          <h1 className="text-3xl font-bold mb-2">{property.title}</h1>
          <p className="text-lg text-muted-foreground">{property.address}</p>

          <div className="mt-6">
            <span className="text-4xl font-bold text-primary">
              {formatPrice(property.deposit)}
            </span>
            {property.priceType === "MONTHLY" && property.monthlyRent && (
              <span className="text-2xl text-muted-foreground ml-2">
                / {property.monthlyRent.toLocaleString()}만
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 좌측: 상세 정보 */}
          <div className="lg:col-span-2 space-y-8">
            {/* 기본 정보 */}
            <section className="bg-card rounded-xl border border-border p-6">
              <h2 className="text-xl font-semibold mb-4">기본 정보</h2>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem label="전용면적" value={formatArea(property.exclusiveArea)} />
                <InfoItem label="방/욕실" value={`${property.rooms}룸 / ${property.bathrooms}욕실`} />
                <InfoItem label="층수" value={`${property.floor}층 / ${property.totalFloors}층`} />
                <InfoItem label="엘리베이터" value={property.hasElevator ? "있음" : "없음"} />
                <InfoItem label="준공연도" value={`${property.builtYear}년`} />
              </div>
            </section>

            {/* 주차 정보 */}
            <section className="bg-card rounded-xl border border-border p-6">
              <h2 className="text-xl font-semibold mb-4">🚗 주차 정보</h2>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem label="주차 방식" value={getParkingTypeLabel(property.parkingType)} />
                <InfoItem label="총 주차대수" value={`${property.parkingTotal}대`} />
                <InfoItem label="세대당 주차" value={`${property.parkingPerUnit}대`} />
                <InfoItem
                  label="SUV 주차"
                  value={property.parkingSuvLimit ? "제한 있음" : "가능"}
                  highlight={!property.parkingSuvLimit}
                />
              </div>
            </section>

            {/* AI 분석 점수 */}
            <section className="bg-card rounded-xl border border-border p-6">
              <h2 className="text-xl font-semibold mb-4">📊 AI 분석 점수</h2>
              <div className="space-y-4">
                {property.safetyScore !== undefined && (
                  <ScoreBar label="안전 점수" score={property.safetyScore} maxScore={10} color="blue" />
                )}
                {property.sunlightHours !== undefined && (
                  <ScoreBar label="채광 (일조시간)" score={property.sunlightHours} maxScore={12} color="yellow" suffix="시간" />
                )}
                {property.noiseScore !== undefined && (
                  <ScoreBar label="소음 점수" score={10 - property.noiseScore} maxScore={10} color="green" description="(낮을수록 조용함)" />
                )}
                {property.hazardIndex !== undefined && (
                  <ScoreBar label="혐오시설 지수" score={10 - property.hazardIndex} maxScore={10} color="purple" description="(낮을수록 좋음)" />
                )}
              </div>
            </section>

            {/* 태그 */}
            {property.vibeTags && property.vibeTags.length > 0 && (
              <section className="bg-card rounded-xl border border-border p-6">
                <h2 className="text-xl font-semibold mb-4">🏷️ 감성 태그</h2>
                <div className="flex flex-wrap gap-2">
                  {property.vibeTags.map((tag) => (
                    <span
                      key={tag.id}
                      className="inline-flex items-center rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary"
                    >
                      #{tag.name}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* 우측: 리뷰 통계 */}
          <div className="space-y-6">
            {/* 리뷰 요약 */}
            <section className="bg-card rounded-xl border border-border p-6">
              <h2 className="text-xl font-semibold mb-4">💬 리뷰 요약</h2>
              {stats && stats.totalReviews > 0 ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-primary">
                      {stats.averageRating.toFixed(1)}
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">
                      {stats.totalReviews}개의 리뷰
                    </div>
                  </div>

                  <div className="space-y-2 pt-4 border-t border-border">
                    <SentimentItem label="주차" data={stats.sentimentSummary.parking} />
                    <SentimentItem label="소음" data={stats.sentimentSummary.noise} />
                    <SentimentItem label="이웃" data={stats.sentimentSummary.neighbor} />
                    <SentimentItem label="관리" data={stats.sentimentSummary.management} />
                  </div>
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-4">
                  아직 리뷰가 없습니다.
                </p>
              )}
            </section>

            {/* CTA */}
            <div className="space-y-3">
              <Button className="w-full" size="lg">
                문의하기
              </Button>
              <Button variant="outline" className="w-full" size="lg">
                관심 매물 등록
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function InfoItem({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={`font-medium ${highlight ? "text-green-600" : ""}`}>
        {value}
      </dd>
    </div>
  );
}

function ScoreBar({
  label,
  score,
  maxScore,
  color,
  suffix = "",
  description = "",
}: {
  label: string;
  score: number;
  maxScore: number;
  color: "blue" | "yellow" | "green" | "purple";
  suffix?: string;
  description?: string;
}) {
  const percentage = Math.min((score / maxScore) * 100, 100);
  const colorClasses = {
    blue: "bg-blue-500",
    yellow: "bg-yellow-500",
    green: "bg-green-500",
    purple: "bg-purple-500",
  };

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-muted-foreground">
          {label} {description}
        </span>
        <span className="font-medium">
          {score.toFixed(1)}
          {suffix} / {maxScore}
        </span>
      </div>
      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${colorClasses[color]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function SentimentItem({
  label,
  data,
}: {
  label: string;
  data: { positive: number; negative: number; neutral: number; score: number };
}) {
  const total = data.positive + data.negative + data.neutral;
  const positivePercent = total > 0 ? (data.positive / total) * 100 : 0;

  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full"
            style={{ width: `${positivePercent}%` }}
          />
        </div>
        <span className={`font-medium ${data.score > 0 ? "text-green-600" : data.score < 0 ? "text-red-600" : ""}`}>
          {data.score > 0 ? "+" : ""}
          {data.score.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
