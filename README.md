# RealEstate - 부동산 서비스

Next.js 14 (App Router)와 FastAPI를 사용하는 모노레포 구조의 부동산 서비스입니다.

## 📁 프로젝트 구조

```
RealEstate/
├── frontend/          # Next.js 14 프론트엔드
│   ├── app/           # App Router 페이지
│   ├── components/    # React 컴포넌트
│   │   └── ui/        # shadcn/ui 컴포넌트
│   ├── lib/           # 유틸리티 함수
│   └── public/        # 정적 파일
├── backend/           # FastAPI 백엔드
│   ├── main.py        # FastAPI 앱 진입점
│   └── requirements.txt
├── vercel.json        # Vercel 배포 설정
└── README.md
```

## 🚀 시작하기

### 프론트엔드 (Next.js)

```bash
cd frontend
npm install
npm run dev
```

프론트엔드는 http://localhost:3000 에서 실행됩니다.

### 백엔드 (FastAPI)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

백엔드는 http://localhost:8000 에서 실행됩니다.

## 🛠️ 기술 스택

### 프론트엔드
- **Next.js 14** - App Router
- **React 18** - UI 라이브러리
- **TypeScript** - 타입 안전성
- **Tailwind CSS** - 스타일링
- **shadcn/ui** - UI 컴포넌트 라이브러리

### 백엔드
- **FastAPI** - Python 웹 프레임워크
- **Pydantic** - 데이터 검증
- **Uvicorn** - ASGI 서버

## 🌐 Vercel 배포

이 프로젝트는 Vercel에 배포하도록 설정되어 있습니다:

- `/` - 프론트엔드 (Next.js)
- `/api/*` - 백엔드 (FastAPI)

### 배포 방법

1. GitHub에 레포지토리를 푸시합니다
2. Vercel에서 새 프로젝트를 생성합니다
3. 레포지토리를 연결하면 자동으로 배포됩니다

## 📦 shadcn/ui 컴포넌트 추가

```bash
cd frontend
npx shadcn@latest add button
npx shadcn@latest add card
# 등등...
```

## 📝 라이선스

MIT License
