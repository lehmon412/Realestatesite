"use client";

import { useEffect, useState } from "react";
import { PropertyCard } from "@/components/PropertyCard";
import { Button } from "@/components/ui/button";
import { getProperties, getNewlywedRecommended } from "@/lib/api";
import type { Property } from "@/types";

export default function Home() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [recommended, setRecommended] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"all" | "newlywed">("all");

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const [allRes, recRes] = await Promise.all([
          getProperties(),
          getNewlywedRecommended(),
        ]);
        setProperties(allRes.data || []);
        setRecommended(recRes.data || []);
      } catch (err) {
        setError("매물을 불러오는데 실패했습니다. 백엔드 서버를 확인해주세요.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const displayProperties = activeTab === "newlywed" ? recommended : properties;

  return (
    <main className="min-h-screen bg-background">
      {/* 히어로 섹션 */}
      <section className="relative bg-gradient-to-br from-primary/5 via-background to-secondary/10 py-16 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            신혼부부를 위한
            <br />
            <span className="text-primary">스마트 부동산</span> 서비스
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            주차, 채광, 안전성까지 AI가 분석한 신혼부부 맞춤 매물을 찾아보세요.
          </p>
          <div className="flex justify-center gap-4">
            <Button size="lg" onClick={() => setActiveTab("newlywed")}>
              신혼부부 추천 보기
            </Button>
            <Button size="lg" variant="outline" onClick={() => setActiveTab("all")}>
              전체 매물 보기
            </Button>
          </div>
        </div>
      </section>

      {/* 탭 & 필터 */}
      <section className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-2">
            <Button
              variant={activeTab === "all" ? "default" : "outline"}
              onClick={() => setActiveTab("all")}
            >
              전체 매물
            </Button>
            <Button
              variant={activeTab === "newlywed" ? "default" : "outline"}
              onClick={() => setActiveTab("newlywed")}
            >
              💑 신혼부부 추천
            </Button>
          </div>
          <div className="text-sm text-muted-foreground">
            {displayProperties.length}개의 매물
          </div>
        </div>

        {/* 신혼부부 추천 설명 */}
        {activeTab === "newlywed" && (
          <div className="bg-primary/5 rounded-lg p-4 mb-6 border border-primary/20">
            <h3 className="font-semibold text-primary mb-2">
              신혼부부 추천 조건
            </h3>
            <ul className="text-sm text-muted-foreground grid grid-cols-2 md:grid-cols-3 gap-2">
              <li>✓ 자주식/혼합 주차</li>
              <li>✓ SUV 주차 가능</li>
              <li>✓ 세대당 주차 1.0대 이상</li>
              <li>✓ 일조량 5시간 이상</li>
              <li>✓ 안전점수 7.0 이상</li>
            </ul>
          </div>
        )}

        {/* 로딩 상태 */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="mt-4 text-muted-foreground">매물을 불러오는 중...</p>
          </div>
        )}

        {/* 에러 상태 */}
        {error && (
          <div className="text-center py-12">
            <div className="bg-destructive/10 text-destructive rounded-lg p-6 max-w-md mx-auto">
              <p className="font-medium mb-2">오류 발생</p>
              <p className="text-sm">{error}</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => window.location.reload()}
              >
                다시 시도
              </Button>
            </div>
          </div>
        )}

        {/* 매물 목록 */}
        {!loading && !error && (
          <>
            {displayProperties.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  {activeTab === "newlywed"
                    ? "추천 조건에 맞는 매물이 없습니다."
                    : "등록된 매물이 없습니다."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayProperties.map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* 푸터 */}
      <footer className="border-t border-border mt-16 py-8 px-6">
        <div className="max-w-6xl mx-auto text-center text-sm text-muted-foreground">
          <p>© 2024 RealEstate. 신혼부부를 위한 스마트 부동산 서비스</p>
        </div>
      </footer>
    </main>
  );
}
