# UI/UX & FIGMA DESIGN SPECIFICATION
# TOEIC AI PLATFORM (`toeic-pilot`)

**Version:** 1.0 (Aligned with SRS v0.3)  
**Target Tools:** Figma (Variables + Auto Layout + Interactive Prototype) → Next.js 15 / Tailwind CSS  
**Scope:** Learner App (Listening & Reading MVP, SM-2 Flashcards, AI Tutor, RAG Docs) + Admin / MLOps Console

---

## 1. Định hướng thẩm mỹ (Design Direction)

**Concept:** **Precision Study Studio** — Không gian luyện thi TOEIC chuẩn mực, sạch sẽ như đề thi trên giấy cao cấp kết hợp bảng điều khiển dữ liệu học tập rõ ràng. Tránh các khối card bóng đổ nặng hay màu gradient trang trí gây nhiễu thị giác khi thí sinh đọc bài dài Part 7.

### Nguyên tắc cốt lõi
1. **Focus-First khi làm bài:** Màn hình làm bài thi (`Exam Player`) ẩn toàn bộ thanh điều hướng ứng dụng chính để chống phân tâm; Reading Part 6–7 dùng **Split-Pane cuộn độc lập** để thí sinh không phải cuộn lên xuống mất dấu đoạn văn.
2. **Typography phục vụ đọc hiểu dài:** UI dùng Sans-serif hiện đại; **riêng đoạn văn Reading Part 6–7 và giải thích chi tiết dùng Serif** giúp giảm mỏi mắt; đồng hồ và điểm số dùng `tabular-nums` để số không bị nhảy khung khi đếm ngược từng giây.
3. **Minh bạch trạng thái AI & Async:** Mọi hành động bất đồng bộ (RAG indexing, AI sinh đề qua Kafka, SSE streaming tool-calls, nguồn trích dẫn `[1]`) đều có trạng thái trực quan và kiểm chứng được nguồn gốc.

---

## 2. Design Tokens (Figma Variables)

### 2.1. Color Palette (Light Mode Primary)

| Token Name | Hex | Vai trò sử dụng |
|---|---|---|
| `bg/canvas` | `#F8FAFC` | Nền trang tổng thể (Slate-50, dịu mắt hơn trắng tinh) |
| `bg/surface` | `#FFFFFF` | Nền vùng làm bài, bảng, drawer, input |
| `bg/subtle` | `#F1F5F9` | Nền hover, vùng header bảng, bubble tin nhắn user |
| `border/default` | `#E2E8F0` | Viền 1px phân tách cấu trúc (hạn chế dùng drop-shadow) |
| `border/strong` | `#CBD5E1` | Viền input focus/hover, đường chia Split-Pane |
| `text/primary` | `#0F172A` | Tiêu đề, nội dung đề thi, chữ chính |
| `text/secondary` | `#475569` | Mô tả phụ, metadata, nhãn điều hướng |
| `text/muted` | `#64748B` | Placeholder, timestamp |
| `brand/primary` | `#1D4ED8` | Cobalt Blue — CTA chính, đáp án đang chọn, active nav |
| `brand/primary-soft` | `#EFF6FF` | Nền nhẹ cho phương án được chọn / citation chip |
| `ai/accent` | `#0F766E` | Deep Teal — Nhận diện AI Tutor, badge nguồn RAG, tiến bộ |
| `ai/accent-soft` | `#F0FDFA` | Nền nhẹ khung giải thích AI / tool-call trace |
| `status/correct` | `#15803D` | Đáp án đúng, trạng thái `COMPLETED`, mastery >= 75% |
| `status/correct-soft` | `#DCFCE7` | Nền đáp án đúng khi review |
| `status/wrong` | `#B91C1C` | Đáp án sai, lỗi `FAILED`, timer < 5 phút |
| `status/wrong-soft` | `#FEE2E2` | Nền đáp án sai khi review |
| `status/warning` | `#B45309` | Gắn cờ câu hỏi (`Flag`), trạng thái `PENDING` / `PROCESSING` |
| `status/warning-soft` | `#FEF3C7` | Nền tag gắn cờ / highlight đoạn văn |

### 2.2. Typography Scale

| Style Name | Font Family | Size / Line Height | Weight | Mục đích |
|---|---|---|---|---|
| `Display / H1` | `Plus Jakarta Sans` | `32px / 40px` | `700` | Tiêu đề trang Dashboard, Landing |
| `Heading / H2` | `Plus Jakarta Sans` | `22px / 30px` | `600` | Tiêu đề section, tên bài thi |
| `Heading / H3` | `Plus Jakarta Sans` | `17px / 24px` | `600` | Tiêu đề card, tên Part |
| `Body / UI` | `Plus Jakarta Sans` | `15px / 22px` | `400 / 500` | Nút, menu, câu hỏi trắc nghiệm |
| `Reading / Passage` | `Source Serif 4` | `17px / 28px` | `400` | Đoạn văn Reading Part 6, Part 7 (`max-width: 68ch`) |
| `Caption / Meta` | `Plus Jakarta Sans` | `13px / 18px` | `500` | Error tag, breadcrumb, tên file |
| `Mono / Timer` | `JetBrains Mono` | `16px / 24px` | `600` | Đồng hồ thi (`tabular-nums`), token/cost admin |

### 2.3. Layout Grids & Breakpoints (Figma Frames)

* **Desktop (`1440 × 900`):**
  * App Shell: Sidebar trái cố định `240px` + Content area linh hoạt (`padding: 24px 32px`, `max-width: 1200px`).
  * Exam Player Shell: Bỏ Sidebar trái, dùng Full-bleed Workspace (`TopBar 64px` + Body `100vh - 64px`).
  * Grid: `12 columns`, `gutter: 24px`.
* **Tablet (`768 × 1024`):** Sidebar thu gọn thành Drawer/Rail `64px`; Split-pane Part 7 chuyển thành stacked hoặc tab chuyển nhanh `Passage | Questions`.
* **Mobile (`390 × 844`):** `4 columns`, `margin: 16px`, `gutter: 16px`; Bottom Navigation Bar (`Home`, `Learn`, `Tests`, `AI Tutor`, `Docs`).

### 2.4. Spacing & Radius

* **Spacing Scale:** `4, 8, 12, 16, 24, 32, 48, 64` px.
* **Radius:** `6px` (Buttons, Inputs, Option Rows), `10px` (Panels, Modals, Drawers), `999px` (Status Badges, Citation Chips).

---

## 3. Tổ chức File Figma (Pages Structure)

Tạo 5 Pages trong file Figma để dễ quản lý và handoff sang code:
1. **`00_Cover & Flows`** — Bìa dự án + Sơ đồ luồng màn hình (User Journey: Đăng ký → Thi → Xem lỗi → AI Tutor → Flashcard).
2. **`01_Design_System`** — Variables (Colors, Spacing), Typography, Icons (`Lucide Icons`), và toàn bộ Component Variants.
3. **`02_Core_App`** — Landing, Auth, Dashboard, Courses/Lessons, SM-2 Flashcards, Documents, Profile.
4. **`03_Exam_&_AI_Studio`** — Test Lobby, Listening Player (Part 1–4), Reading Split-Pane Player (Part 5–7), Result & Mistake Review, AI Tutor (Full & Drawer).
5. **`04_Admin_&_MLOps`** — Quiz Draft Approval (HITL), Question Bank Manager, AI Telemetry & Cost Console.

---

## 4. Component Library cần dựng (`01_Design_System`)

| Component | Variants & States cần thiết kế | Ghi chú hành vi |
|---|---|---|
| **`Button`** | `Primary`, `Secondary`, `Ghost`, `Danger` × `Default`, `Hover`, `Disabled`, `Loading` | Nhãn động từ rõ nghĩa: `"Bắt đầu làm bài"`, `"Nộp bài"`, `"Lưu Flashcard"` |
| **`TOEIC Option Row`** | `Unselected`, `Selected`, `Eliminated (gạch ngang mờ)`, `Correct`, `Wrong (User Pick)` | Có badge tròn `A/B/C/D` bên trái; nút icon mắt/gạch bỏ bên phải để loại đáp án nhiễu |
| **`Question Navigator Cell`** | `Unanswered`, `Current`, `Answered`, `Flagged`, `Correct`, `Wrong` | Ô vuông `36×36px` có dấu chấm cam góc trên phải nếu `Flagged` |
| **`Audio Player Bar`** | `Ready`, `Playing`, `Paused`, `Locked (Mock Test mode)` | Thanh tiến trình có timestamp `01:12 / 02:45`, tốc độ `0.85x / 1.0x / 1.15x` |
| **`Mastery Meter`** | `Low (<50%)`, `Mid (50–74%)`, `High (>=75%)` | Thanh ngang mảnh + % + `confidence` (VD: `42% · 12 câu`) |
| **`Status Pill`** | `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `DRAFT`, `APPROVED` | Dùng chung cho Document Pipeline & AI Quiz Generation Jobs |
| **`AI Citation Chip`** | `Default`, `Hover/Active` | VD: `[1] NguPhapPart5.pdf · tr.4` — click mở popover xem đoạn gốc |
| **`Toast / Inline Alert`** | `Success`, `Error`, `Job Running` | Thông báo kết thúc job Kafka (`"Bộ đề AI Part 5 đã sẵn sàng ở mục Draft"`) |

---

## 5. Đặc tả chi tiết từng màn hình (13 Screens)

### Screen 01 — Landing Page (`/`)
* **Mục tiêu:** Trình bày rõ nền tảng TOEIC Listening & Reading + thử ngay tính năng giải thích AI có trích dẫn.
* **Layout:**
  * Header (`64px`): Logo `TOEIC Pilot`, Links (`Tính năng`, `Lộ trình`, `Tài liệu RAG`), CTA (`Đăng nhập`, `Bắt đầu miễn phí`).
  * Hero Split (`2 cột`):
    * Trái: Tiêu đề rõ ràng + mô tả ngắn + 2 nút (`Làm bài test thử 10 phút`, `Xem kiến trúc hệ thống`).
    * Phải (**Interactive Demo Widget**): Hiển thị 1 câu Part 5 thật kèm 4 lựa chọn và khung xem trước **AI Tutor** giải thích bẫy ngữ pháp + chip trích dẫn tài liệu.
  * Section 2: 3 trụ cột giá trị (Luyện đề sát cấu trúc Part 1–7, Mastery & SM-2 Flashcard từ câu sai, Hybrid RAG trên tài liệu cá nhân).

---

### Screen 02 — Authentication (`/login`, `/register`)
* **Layout Split `50/50` (Desktop):**
  * Trái: Form Email, Mật khẩu, nút hiện/ẩn mật khẩu, thông báo lỗi inline rõ ràng. Ở màn `/register` có thêm bước chọn **Mục tiêu TOEIC** (`550+`, `650+`, `750+`, `850+`) và trình độ hiện tại để lưu thẳng vào `user_profiles`.
  * Phải: Bảng tóm tắt lộ trình cá nhân hóa tương ứng với mục tiêu người dùng vừa chọn.

---

### Screen 03 — Learner Dashboard (`/dashboard`)
* **Mục tiêu:** Trả lời ngay 3 câu hỏi của người học: *Điểm hiện tại của tôi? Tôi yếu nhất chỗ nào? Hôm nay tôi nên làm gì?*
* **Wireframe Layout:**

```text
+---------+----------------------------------------------------------------+
| Sidebar | TopBar: "Xin chào, Minh"        [Mục tiêu: 750] [Làm Test mới] |
|         +----------------------------------------------------------------+
| Home    | [KPI 1: Điểm dự đoán] [KPI 2: Listening/Reading] [KPI 3: SM-2] |
| Courses |  640 / 990 (+25)       L: 335 | R: 305           18 thẻ cần ôn |
| Flash.. +----------------------------------+-----------------------------+
| Tests   | NEXT BEST ACTION (Explainable)   | TOP WEAKNESSES (Mastery)    |
| Tutor   | "Ôn Part 5 - Word Form (41%)"    | [Radar Chart Part 1-7]      |
| Docs    | Lý do: Sai 4/6 câu gần nhất      | 1. part5.word_form    41%   |
|         | [Làm ngay 10 câu (~8 phút)]      | 2. part2.indirect     48%   |
| Profile |                                  | 3. part7.inference    54%   |
|         +----------------------------------+-----------------------------+
|         | Lịch sử bài thi gần nhất (Table) | Tiến độ khóa học đang học   |
+---------+----------------------------------+-----------------------------+
```

* **States cần vẽ:** `New Learner Empty State` (chưa làm bài nào → gợi ý làm Mini Diagnostic Test 20 câu để xác định trình độ).

---

### Screen 04 — Courses & Lesson Detail (`/courses`, `/lessons/[id]`)
* **Màn `/courses`:** Bộ lọc ngang theo `Kỹ năng (All / Reading / Listening)`, `Part (1–7)`, `Trình độ`. Lưới card 3 cột hiển thị tên bài, số phút ước tính, thanh tiến độ hoàn thành.
* **Màn `/lessons/[id]`:**
  * Header: Breadcrumb + Thanh tiến độ + Nút `"Đánh dấu hoàn thành"`.
  * Body (`max-width: 780px` ở giữa + nút nổi `"Hỏi AI về bài này"`):
    * Nếu Listening: Sticky Audio Player + Transcript có thể ẩn/hiện (`Show Transcript`).
    * Nếu Reading: Nội dung bài giảng ngữ pháp/chiến thuật làm bài + ví dụ minh họa + mini check 2–3 câu cuối bài.

---

### Screen 05 — SM-2 Flashcards (`/flashcards`)
* **Màn tổng quan Decks:** Thẻ mặc định **"Từ vựng từ câu làm sai"** (tự sinh từ Kafka `assessment.submitted`) + các deck tự tạo. Hiện badge số thẻ `Due today`.
* **Màn ôn tập (`/flashcards/[deckId]/study`):**
  * Top: Progress bar (`12 / 20`) + Nút thoát.
  * Center Card (`560 × 340px`, nhấn Space để lật):
    * *Mặt trước:* Từ vựng / Cụm collocation + Phiên âm + Nút loa phát âm + Câu ví dụ ngữ cảnh TOEIC (tô đậm từ khóa).
    * *Mặt sau:* Nghĩa tiếng Việt + Giải thích cách dùng hay gặp trong đề TOEIC + Link tới câu hỏi gốc đã làm sai.
  * Bottom Rating Bar (chỉ hiện sau khi lật): 4 nút SM-2 hiển thị khoảng thời gian ôn kế tiếp: `Again (10m)` · `Hard (1d)` · `Good (3d)` · `Easy (7d)`.

---

### Screen 06 — Tests & Practice Lobby (`/tests`)
* **Tabs:** `Thi thử (Mock Tests)` | `Luyện theo Part` | `Bài tập AI tạo (Draft & Ready)`.
* **Thanh tạo bài AI Adaptive Drill (CTA nổi bật):**
  * Form chọn nhanh hoặc Modal: Chọn `Part (5, 6, 7 / 1–3)`, `Kỹ năng yếu muốn tập trung` (tự gợi ý các tag Mastery < 60%), `Số câu (5 / 10 / 20)`, `Độ khó`, `Tài liệu RAG tham chiếu` (tùy chọn), checkbox `Tạo Audio nghe (TTS)`.
  * Khi bấm tạo: Hiện job card với trạng thái realtime (`QUEUED → GENERATING → READY TO REVIEW`) để người học tiếp tục dùng app mà không bị treo màn hình.

---

### Screen 07 — Exam Player: Listening Parts 1–4 (`/tests/[id]/listening`)
* **Đặc tả:** Không có sidebar app. Toàn bộ tập trung vào nghe và chọn nhanh.

```text
+--------------------------------------------------------------------------+
| [← Thoát]  TOEIC Mock Test #04 · Part 3       ⏱ 114:22   [Nộp bài]      |
+---------------------------------------------------+----------------------+
|                                                   | BẢNG CÂU HỎI (1-100) |
|  🔊 [▶] ───●────────────── 00:42 / 01:15   [1.0x] | [1][2][3] ...        |
|                                                   | Đã làm: 34/100       |
|  [Nếu Part 1: Ảnh đề thi 480×320px]               | Gắn cờ: 2            |
|  [Nếu Part 3/4 có bảng/biểu đồ: Ảnh bên trái]     |                      |
|                                                   | [Chuyển sang Reading]|
|  Câu 32. Where does the conversation take place?  |                      |
|   (A) At a travel agency                    [👁]  |                      |
|   (B) At an airport terminal                [👁]  |                      |
|   (C) In a hotel lobby                      [👁]  |                      |
|   (D) Inside a train station                [👁]  |                      |
|                                                   |                      |
|  [🏴 Gắn cờ xem lại]        [← Trước] [Tiếp →]    |                      |
+---------------------------------------------------+----------------------+
```

* **Lưu ý UX:** Trong chế độ `Mock Test`, khóa thanh tua audio nếu cấu hình thi thật; trong chế độ `Practice`, cho phép tua, lặp đoạn và đổi tốc độ `0.85x–1.25x`.

---

### Screen 08 — Exam Player: Reading Parts 5–7 (`/tests/[id]/reading`)
* **Part 5:** Bố cục 1 cột căn giữa (`max-width: 720px`) giúp mắt tập trung tối đa vào câu điền từ.
* **Part 6 & Part 7 (Split-Pane 2 cột cuộn độc lập):**

```text
+--------------------------------------------------------------------------+
| [← Thoát]  Part 7 · Double Passage            ⏱ 42:10    [Nộp bài]      |
+-----------------------------------+-----------------------------------+--+
| CỘT TRÁI (Cuộn độc lập - Serif)  | CỘT PHẢI (Cuộn độc lập - Sans)    |N |
| [Highlight vàng] [Cỡ chữ A-/A+]  | Câu 176. Why was the email sent?  |A |
| --------------------------------- |  (A) To confirm a shipment        |V |
| Passage 1: Email                  |  (B) To request a refund          |  |
| From: H. Tanaka                   |  (C) To reschedule a meeting      |I |
| Subject: Revised Schedule         |  (D) To announce a promotion      |G |
| ...                               |                                   |A |
| Passage 2: Notice                 | Câu 177. ...                      |T |
| ...                               |                                   |O |
|                                   | [🏴 Gắn cờ]       [←] [Tiếp →]    |R |
+-----------------------------------+-----------------------------------+--+
```

---

### Screen 09 — Exam Result & Mistake Review (`/attempts/[id]/result`)
* **Khối tổng quan trên cùng:**
  * Tổng điểm quy đổi TOEIC: **`685 / 990`** (`Listening: 360` · `Reading: 325`) + Số câu đúng (`138/200`) + Thời gian làm (`108 phút`).
  * Bảng phân tích tỷ lệ đúng theo **Part 1 → Part 7** và danh sách **Top Error Tags cần cải thiện**.
  * 2 CTA chính: `"Luyện lại các câu sai"` và `"Tạo Flashcard từ lỗi sai"`.
* **Khối xem chi tiết từng câu:**
  * Bộ lọc: `Tất cả (200)` | `Câu sai (62)` | `Đã gắn cờ (9)`.
  * Mỗi câu hiển thị: Đáp án user chọn (đỏ nếu sai), đáp án đúng (xanh), giải thích ngắn gọn + Transcript (nếu Listening) + **2 action buttons**:
    * **`Hỏi AI Tutor câu này`** → Mở **AI Tutor Slide-over Drawer** bên phải, tự gắn sẵn context câu hỏi đó!
    * **`+ Lưu Flashcard`** → Lưu từ khóa/cấu trúc ngữ pháp của câu đó vào Deck ôn SM-2.

---

### Screen 10 — AI Tutor (`/tutor` & Slide-over Drawer `460px`)
* **Mục tiêu:** Thể hiện rõ trải nghiệm **Agentic AI + Hybrid RAG + SSE Streaming** (không chỉ là khung chat đơn giản).
* **Layout `/tutor` (3 vùng khi mở full):**
  * Trái (`260px`): Nút `+ Cuộc trò chuyện mới`, danh sách phiên chat, bộ chọn **Ngữ cảnh đính kèm** (chọn tài liệu RAG cụ thể hoặc kết quả thi gần đây).
  * Giữa (Chat Stream):
    * Prompt gợi ý nhanh khi trống (`"Phân tích lỗi sai Part 5 gần nhất của tôi"`, `"Tóm tắt bẫy thì tương lai trong tài liệu đã tải"`, `"Tạo 10 câu luyện Word Form"`).
    * Bong bóng trả lời của AI Tutor khi đang stream:
      1. **Agent Activity Accordion (thu gọn mặc định sau khi xong):**
         * `✓ Đã kiểm tra điểm Mastery từ Assessment Service`
         * `✓ Đã tìm 4 đoạn liên quan trong NguPhap_TOEIC.pdf`
      2. **Nội dung Markdown** (in đậm công thức, bảng so sánh).
      3. **Citation Chips** ở cuối đoạn (`[1] NguPhap_TOEIC.pdf · tr.12`). Click vào chip sẽ mở **Source Evidence Panel** bên phải (hoặc popover) tô sáng đúng đoạn văn gốc!

---

### Screen 11 — Personal Documents & RAG (`/documents`)
* **Mục tiêu:** Quản lý kho tri thức cá nhân và theo dõi pipeline Kafka xử lý tài liệu.
* **Thành phần:**
  * Vùng kéo thả Upload (`PDF, DOCX, TXT, PPTX` — tối đa `20 MB`), thanh tiến trình upload lên MinIO.
  * Bảng danh sách tài liệu: Tên file + Icon loại file, Dung lượng, Trạng thái (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`), Số chunks (`142 chunks`), Ngày tải lên, Actions (`Hỏi AI với tài liệu này`, `Thử lại` nếu Failed, `Xóa`).
  * Thanh **Test RAG Retrieval** nhanh (tùy chọn rất hay cho portfolio): nhập câu truy vấn để xem top-k đoạn trích Hybrid Search (`Vector + Full-Text Score`) trả về trực tiếp.

---

### Screen 12 — Profile & Settings (`/profile`)
* Thông tin tài khoản (`Email`, `Họ tên`, `Role badge`).
* Cấu hình học tập: Slider/Input mục tiêu TOEIC (`300–990`), trình độ hiện tại, nhắc lịch ôn Flashcard.
* Bảo mật: Đổi mật khẩu, danh sách phiên đăng nhập / nút Đăng xuất khỏi tất cả thiết bị (thu hồi Refresh Tokens).

---

### Screen 13 — Admin & MLOps Console (`/admin`)
*(Layout gọn với 3 Tabs chính — điểm nhấn cực mạnh cho phỏng vấn Backend/DevOps/MLOps)*
* **Tab 1 — AI Quiz Draft Approval (Human-in-the-Loop):**
  * Danh sách các bộ câu hỏi do `ai-worker` sinh xong (`status = DRAFT`).
  * Xem trước câu hỏi, nghe thử audio TTS, chỉnh sửa nhanh đáp án/giải thích/Error Tag rồi bấm **`Duyệt & Publish`** hoặc **`Từ chối`**.
* **Tab 2 — Question Bank & Courses:**
  * Quản lý đề thi chuẩn, upload file MP3/ảnh lên MinIO, gắn `Error Taxonomy Tags`, cấu hình bảng quy đổi điểm TOEIC.
* **Tab 3 — AI Traces, Cost & Pipeline Monitor (LLMOps):**
  * 4 KPI cards: `Tổng LLM Requests (24h)`, `Avg Latency (ms)`, `Tổng Tokens & Ước tính chi phí ($)`, `Tỷ lệ lỗi Pipeline (%)`.
  * Bảng `agent_telemetry_logs`: Thời gian, User, Intent, Tools đã dùng, Số Tokens, Chi phí, Latency → Click 1 dòng để mở **Trace Drawer** xem full input/output & RAG chunks đã truy xuất.
  * Danh sách Document/Quiz Jobs thất bại & nút **Replay từ DLQ**.

---

## 6. Checklist Prototype Flows nên nối dây trong Figma

Khi trình bày portfolio hoặc quay video demo từ Figma, hãy nối sẵn 4 luồng tương tác chính:
1. **Flow 1 (Core Exam UX):** `Dashboard` → `Test Lobby` → `Reading Split-Pane (chọn đáp án + gắn cờ + Highlight)` → `Result Screen`.
2. **Flow 2 (AI Tutor + RAG Citation):** Từ `Result Screen` bấm `"Hỏi AI Tutor câu này"` → Mở Drawer AI streaming → Click `Citation Chip [1]` để hiện đoạn trích gốc từ tài liệu.
3. **Flow 3 (Closed-loop Learning):** Từ `Result Screen` bấm `"Lưu Flashcard"` → Sang màn `SM-2 Flashcards` lật thẻ và chọn mức độ nhớ.
4. **Flow 4 (HITL & MLOps Admin):** `Admin Console` duyệt `Quiz Draft` từ AI → Kiểm tra `AI Trace & Token Cost`.

