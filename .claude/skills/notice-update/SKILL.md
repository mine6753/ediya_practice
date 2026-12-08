---
name: notice-update
description: 이디야 본사 공지(order.ediya.com)를 새 기준일로 다시 검토해 data/rawdata.json을 갱신하는 절차. 사용자가 "공지 업데이트", "공지 갱신", "N월 N일 기준으로 공지" 등을 요청하거나 /notice-update를 실행할 때 사용. 로컬 세션(Claude 데스크톱 앱)의 내장 브라우저로 원문을 직접 확인해야 하므로, 내장 브라우저 도구가 없는 세션에서는 진행하지 않는다.
---

# 공지 데이터 갱신 (/notice-update)

AGENTS.md의 R-006에 따라 공지 데이터(`data/rawdata.json`)는 이 절차로만 갱신해요.
인자로 기준일(YYYY-MM-DD)을 받을 수 있고, 없으면 오늘 날짜를 기준일로 써요.

## 0. 준비

1. 저장소 루트의 `AGENTS.md`를 읽고 답변 구조와 확정 규칙(R-001~)을 따른다.
2. `git pull`로 main을 최신으로 맞춘다.
3. `data/rawdata.json`의 지금 `base_date`(직전 기준일), `priority_rule`, `excluded`를 읽는다. 타입과 필드는 `data/schema.ts`와 `data/schema.json`을 따른다.
4. 내장 브라우저 도구(`Claude_Browser`)가 있는지 확인한다. 없으면 여기서 멈추고, 데스크톱 앱 로컬 세션에서 다시 실행해야 한다고 알린다. 원문을 보지 않고 공지를 추측해서 채우지 않는다.

## 1. 원문 열기와 로그인

1. 내장 브라우저로 `https://order.ediya.com`을 연다. 브라우저 패널이 보이는지 확인하고, 안 보이면 패널을 여는 방법을 안내한다.
2. **로그인은 사용자가 직접 한다.** 아이디·비밀번호를 채팅으로 받거나 대신 입력하지 않는다. 이미 로그인돼 있으면 그대로 쓰고, 로그아웃이나 계정 설정 변경은 하지 않는다.
3. 로그인이 끝났다고 하면 본사 공지사항 게시판(`/board/notice`)으로 이동한다.

## 2. 공지 수집

1. 게시판 목록에서 **직전 기준일 다음 날 ~ 새 기준일**에 올라온 공지를 모두 찾는다. 목록이 여러 쪽이면 해당 기간이 끝날 때까지 넘긴다.
2. 공지마다 상세 페이지를 열어 `get_page_text`로 본문을 읽고 아래를 뽑는다.
   - `id`: 주소의 공지 번호 (`/board/notice/<id>`)
   - `date`: 게시일, `title`: 제목 (앞의 `[팀명]`은 떼고 팀 이름으로 따로 기록)
   - `summary`: 한두 문장 요약, `key_points`: 핵심 내용 목록
   - `action`: 매장에서 해야 할 일, `deadline`: 마감일 (있을 때만)
   - `url`: `https://order.ediya.com/board/notice/<id>`
3. 원문에 없는 내용은 만들지 않는다. 날짜나 대상이 불분명하면 검토 표에 "확인 필요"로 표시한다.

## 3. 분류

1. **제외:** `excluded`에 적힌 유형(지난 캘린더·게시가이드, 월간 교육자료, 댓글 이벤트, 이러닝 업로드, 최신 공지로 대체된 이전 공지 등)과 **새 기준일 기준으로 마감·기간이 이미 지난 공지**는 뺀다.
2. **우선순위:** `priority_rule`의 긴급(1) / 중요(2) / 참고(3) 기준을 그대로 적용한다. `priority_label`은 숫자와 짝을 맞춘다.
3. **기존 공지 재판정:** 이미 `rawdata.json`에 있는 공지도 새 기준일로 다시 본다 (유지 / 등급 변경 / 제외).
4. `priority_rule`에 특정 달(예: "12월")이 들어 있고 기준일의 달이 바뀌었으면, 문구를 바꿀지 사용자에게 먼저 묻는다.

## 4. 검토 표와 승인

아래 열로 표를 만들어 보여준다. 변경 구분이 있는 공지를 위로 올린다.

| id | 게시일 | 팀 | 제목 | 제안 우선순위 | 변경(신규·유지·변경·제외) | 판단 이유 (한 줄) |

- 제외할 공지도 이유와 함께 표에 넣는다.
- 진행 여부는 버튼으로 묻는다. 확인 버튼만 강조한다 (R-004).
- 수정 요청이 오면 반영한 표를 다시 보여주고 승인받는다.

## 5. rawdata.json 갱신

승인받은 내용만 반영한다. 새 파일이나 폴더는 만들지 않는다 (필요하면 R-003·R-005대로 먼저 승인받기).

- `base_date`: 새 기준일
- `teams`: 팀별로 묶고 `count`(공지 수), `urgent`(긴급 수)를 다시 센다.
- `rank`: 긴급 수 많은 순 → 공지 수 많은 순 → 중요 수 많은 순으로 1부터 매긴다.
- 팀 안 공지 순서: 우선순위 → 마감일 빠른 순 → 게시일 최신 순
- `total`: 모든 팀 `count`의 합
- `excluded`: 이번에 뺀 건수와 유형으로 문구를 갱신한다.

## 6. 검증과 커밋

1. 아래로 데이터가 앞뒤가 맞는지 확인한다. 출력이 `OK`가 아니면 고치고 다시 확인한다.

   ```bash
   node -e '
   const d=require("./data/rawdata.json");const L={1:"긴급",2:"중요",3:"참고"};const e=[];
   let sum=0;d.teams.forEach((t,i)=>{sum+=t.count;
     if(t.rank!==i+1)e.push(t.team+": rank 순서");
     if(t.count!==t.notices.length)e.push(t.team+": count");
     if(t.urgent!==t.notices.filter(n=>n.priority===1).length)e.push(t.team+": urgent");
     t.notices.forEach(n=>{if(L[n.priority]!==n.priority_label)e.push(n.id+": priority_label");
       if(n.deadline&&n.deadline<d.base_date)e.push(n.id+": 지난 마감");});});
   if(sum!==d.total)e.push("total");console.log(e.length?e.join("\n"):"OK");'
   ```

2. `pnpm lint`와 `pnpm build`가 통과하는지 확인한다 (R-001).
3. `pnpm dev`로 `/dashboard`를 열어 목록, 팀 필터, 미리보기 패널이 정상인지 본다.
4. main에 커밋하고 푸시한다. 메시지 예: `공지 데이터 2026-12-08 기준 갱신 (신규 N건, 제외 N건)`
5. 배포는 사용자가 요청할 때만 한다 (R-002).
