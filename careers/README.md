# 트랜드메카 채용 사이트 (1차 테스트 시안)

정적 HTML 사이트입니다. 빌드 없이 폴더째 올리면 동작합니다.

## 미리보기
```
cd careers
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

## 페이지 구성 (지현님 메뉴안 12/1 기준)
1. index.html : 트랜드메카 (한눈에 보는 트랜드메카, 주요 총판, About us, 연혁, 인재상, 복지)
2. culture.html : 트랜드메카 문화 (조직도, 사업 구조 개요, 팀별 분위기·필요 역량)
3. news.html : 소식 (트랜드메카 일지, 새소식)
4. recruit.html : 채용공고 (검색·필터, 상세, 채용 절차) / apply.html : 지원서
5. faq.html : FAQ (지원·전형·생활 문의) + 질문 접수 폼
6. admin.html : 관리자 (채용공고 · 트랜드메카 일지 · 새소식(블로그) · FAQ · 문의함 · 지원서(2차 예정))

## 내용 수정
- claude.ai 미리보기에서는 admin.html(관리자)에서 수정하면 사이트에 바로 반영됩니다. (Editor 이상 권한 필요)
- 저장소: 미리보기의 공유 db (assets/store.js). 저장소가 없거나 비어 있으면 assets/data.js 기본 데이터를 보여 줍니다.
- 기본(예시) 데이터 원본 : assets/data.js
- 글꼴 : assets/fonts/PretendardVariable.woff2 (SIL OFL, 라이선스 파일 동봉)
- 색상 · 서체 : assets/style.css 상단 변수 (브랜드 가이드 v1.0: Navy #1B2230, Blue #5E8BFF, Black #111111, Light Gray #D8DDE5, Pretendard)
- 헤더 · 푸터 : assets/app.js

## 확인 필요 항목 (화면에 노란 "확인 필요" 표시)
- 인재상 : 공식 확정 전 초안(성실함·학습 태도·협업 태도·실행력)
- 복지 : 시차출근제 외 항목은 예시
- 팀별 분위기·필요 역량 : 각 팀 확인 필요
- 채용공고 전체, 채용 절차, FAQ 답변, 새소식 : 예시
- 개인정보 수집·이용 동의 문구 : 법무/보안 검토 필요

## 출처
- 수치 · 연혁 · 사업 구조 · 브랜드 소개 · 사진 : 트랜드메카 회사소개서 ver_kr_2606
- 컬러 · 서체 · 로고 사용 : 2026 트랜드메카 브랜드가이드 Version 1.0
- 대표자 · 사업자등록번호 · 인증 이력 : trendmecca.co.kr 하단 정보

## 권한 (db 규칙)
- 사이트 내용(jobs/journal/news/faq/meta): 누구나 읽기, Editor 이상만 쓰기
- 문의(inquiries/<사용자id>): 본인만 작성(Contributor 이상), 관리자만 전체 열람

## 2차 작업 시 필요한 것
- 지원서 접수 서버 연결 (현재는 제출해도 전송·저장되지 않음)
- 지원자 개인정보 저장 · 암호화 · 보관 기간 · 접근 권한 검토
- 사내 서버 또는 Cloudflare 배포 방식 결정
