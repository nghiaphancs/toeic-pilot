import type { AudioLine } from "@/components/ToeicAudioPlayer";

export interface GraphicTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface EtsExamQuestion {
  id: string;
  itemNumber: number;
  section: "LISTENING" | "READING";
  part: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  groupId: string;
  imageUrl?: string;
  imageAlt?: string;
  audioLabel?: string;
  audioLines?: AudioLine[];
  graphicTable?: GraphicTable;
  hideOptionsDuringTest?: boolean;
  passageHeader?: string;
  passage?: string;
  text: string;
  options: Record<string, string>;
  correct: string;
  explanation: string;
  tag: string;
}

// ---------- LISTENING SCRIPTS (ETS Form ST-05 Official Script) ----------

const P3_32_34_AUDIO: AudioLine[] = [
  { speaker: "Narrator", text: "Questions 32 through 34 refer to the following conversation." },
  {
    speaker: "Woman (US)",
    text: "Hello. I'm calling about a coffee machine I purchased from your Web site. It stopped working even though I haven't had it for very long. I expected it to last much longer than this.",
  },
  {
    speaker: "Man (AU)",
    text: "Oh, I'm sorry to hear that. Our warranty covers products for up to a year. Do you know when you bought it?",
  },
  {
    speaker: "Woman (US)",
    text: "I've had it for a little over a year, so the warranty has probably just expired. This is so disappointing.",
  },
  {
    speaker: "Man (AU)",
    text: "Well, I'll tell you what we can do. Although we can't replace it, since you're a valued customer I can offer you a coupon for forty percent off your next purchase.",
  },
];

const P3_35_37_AUDIO: AudioLine[] = [
  { speaker: "Narrator", text: "Questions 35 through 37 refer to the following conversation." },
  {
    speaker: "Man (AU)",
    text: "Oh, hi Yolanda—I'm surprised to see you at the front desk this late. Don't you usually work at the hotel in the morning?",
  },
  {
    speaker: "Woman (US)",
    text: "Actually, I'm going to be working the evening shift for a while; I'm covering for a front-desk supervisor who was just promoted, but only until the hotel hires a permanent replacement.",
  },
  {
    speaker: "Man (AU)",
    text: "Oh, so there's a front-desk supervisor position open? I've been looking for a chance to take on a managerial role. Are they still accepting applications?",
  },
  {
    speaker: "Woman (US)",
    text: "Yes, and if you don't mind working evening hours, I think you have a good chance at the job. I'd contact the manager right now, though—she's starting interviews this week.",
  },
];

const P3_38_40_AUDIO: AudioLine[] = [
  {
    speaker: "Narrator",
    text: "Questions 38 through 40 refer to the following conversation with three speakers.",
  },
  {
    speaker: "Man (AU)",
    text: "Have you two taken a look at the progress they've made upstairs on the office expansion? It looks great!",
  },
  {
    speaker: "Woman (US)",
    text: "I know! I can't believe it! And the offices up there have amazing views of the city.",
  },
  {
    speaker: "Man (CA)",
    text: "I wonder which division will move up there when it's finished.",
  },
  {
    speaker: "Woman (US)",
    text: "I heard it's the research department.",
  },
  {
    speaker: "Man (AU)",
    text: "Ah, because they have the most people.",
  },
  {
    speaker: "Woman (US)",
    text: "Probably. I'd love to have an office on that floor, though.",
  },
  {
    speaker: "Man (CA)",
    text: "Yeah. Well, the company must be making good money if they're adding that space!",
  },
  {
    speaker: "Man (AU)",
    text: "I think you're right, there!",
  },
];

const P3_41_43_AUDIO: AudioLine[] = [
  {
    speaker: "Narrator",
    text: "Questions 41 through 43 refer to the following conversation and list.",
  },
  {
    speaker: "Woman (UK)",
    text: "Larry, we have a new graphic designer starting next month and we'll need to set her up with a laptop and extra monitor. Can you place orders for those?",
  },
  {
    speaker: "Man (CA)",
    text: "Sure. You know our vendor has raised their prices, right?",
  },
  { speaker: "Woman (UK)", text: "Really?" },
  {
    speaker: "Man (CA)",
    text: "Yes. I just looked at the catalog a few minutes ago, and their current models are more expensive.",
  },
  {
    speaker: "Woman (UK)",
    text: "Right. Well, our budget per work area is one thousand dollars maximum. So let's order the system with the largest screen that falls within that price.",
  },
  {
    speaker: "Man (CA)",
    text: "OK. I'll take a look at the prices again and place the order.",
  },
];

const P3_41_43_TABLE: GraphicTable = {
  title: "Vendor System Price List",
  headers: ["Screen Size", "System Price"],
  rows: [
    ["11 inches", "$799"],
    ["13 inches", "$899"],
    ["15 inches", "$999"],
    ["17 inches", "$1,099"],
  ],
};

const P4_71_73_AUDIO: AudioLine[] = [
  { speaker: "Narrator", text: "Questions 71 through 73 refer to the following telephone message." },
  {
    speaker: "Man (CA)",
    text: "Hello Mr. Lee, this is Thomas from BKS Auto Shop calling with some information about your car repair. I know we told you that it would take until next week to get the part we ordered, but we got the part early, and I was able to finish the repair. We're going to be closing for the day in a few minutes, but you're welcome to come get your car anytime tomorrow. If you need a ride to the shop tomorrow, let me know, and I can arrange one for you.",
  },
];

const P4_74_76_AUDIO: AudioLine[] = [
  { speaker: "Narrator", text: "Questions 74 through 76 refer to the following talk." },
  {
    speaker: "Woman (US)",
    text: "OK, before you start serving food, I want to let you know that the restaurant is a bit understaffed tonight. Tamara called me this afternoon to let me know that she has a cold. So I'm asking each of you to be in charge of one extra table tonight. Please also remember to tell each table of guests about our new menu special—it's a rice dish with assorted grilled vegetables. I think it'll be very popular because many of our customers have been asking for more vegetarian options. That's all for tonight.",
  },
];

const P4_77_79_AUDIO: AudioLine[] = [
  {
    speaker: "Narrator",
    text: "Questions 77 through 79 refer to the following excerpt from a meeting.",
  },
  {
    speaker: "Man (AU)",
    text: "So I called this meeting to discuss our contract with Torland Advertising and to decide whether we should continue to use them to develop our radio advertising materials. I had a discussion with their people yesterday and I have to say, I'm a little concerned. They seem much more focused on cutting their costs than they are on providing good quality advertising for us. Here's the thing. If we decide to end this business relationship, we'll need to pay them for anything they've already developed. Please take a minute to look at this contract with me. You'll see that's part of the agreement we made.",
  },
];

const P4_80_82_AUDIO: AudioLine[] = [
  {
    speaker: "Narrator",
    text: "Questions 80 through 82 refer to the following talk and program.",
  },
  {
    speaker: "Woman (UK)",
    text: "We're happy to see you all at this seminar this afternoon—we have a lot of useful information to cover. But before we start, a few administrative details. There will be one break, half way through the afternoon. You can leave your laptops here if you leave the room—there will always be someone in here—but do keep your money and phones or other small electronic devices with you. Don't leave them at the tables. And please note that there's an error in your printed program: there will be a change—a switch—in times for the last two presenters. Ms. Ohta has to leave a little early today.",
  },
];

const P4_80_82_TABLE: GraphicTable = {
  title: "Seminar Program",
  headers: ["Presenter", "Time"],
  rows: [
    ["Ms. Carbajal", "1:00–1:50"],
    ["Mr. Buteux", "1:55–2:45"],
    ["BREAK", "2:45–3:00"],
    ["Mr. Chambers", "3:00–3:50"],
    ["Ms. Ohta", "3:55–4:45"],
  ],
};

// ---------- READING PASSAGES (ETS Form ST-05) ----------

const PART6_PASSAGE = `To: Project Leads
From: James Pak
Subject: Training Courses

To all Pak Designs project leaders:

In the coming weeks, we will be organizing several training sessions for [131] _______ employees. At Pak Designs, we believe that with the proper help and support from our senior project leaders, less experienced staff can quickly [132] _______ a deep understanding of the design process. [133] _______, they can improve their ability to communicate effectively across divisions. When employees at all experience levels interact, every employee's competency level rises and the business overall benefits. For that reason, we are urging experienced project leaders to attend each one of the interactive seminars that will be held throughout the coming month. [134] _______.

Thank you for your support.

James Pak
Pak Designs`;

const PART7_ARTICLE_PASSAGE = `Salinas Products to Acquire Pablo's Restaurant Chain

On Monday, Salinas Products, a large food distributor based in Mexico City, announced its plans to acquire the Pablo's restaurant chain. Pablo Benavidez, the chain's owner, had been considering holding an auction for ownership of the chain. He ultimately made the decision to sell to Salinas without seeking other offers. According to inside sources, Salinas has agreed to keep the restaurant's name as part of the deal.

Mr. Benavidez started the business 40 years ago right after finishing school. He opened a small food stand in his hometown of Cancún. Following that, he opened restaurants in Puerto Vallarta and Veracruz, and there are now over 50 Pablo's restaurants nationwide.`;

const PART7_NOTICE_PASSAGE = `Notice Board Space Available to Community Groups

Mooringtown Library is pleased to invite local community groups to use the free advertising space on its new notice board, located outside the front entrance of the library. Space on the board is available for up to four weeks at a time.

Notices must be approved in advance at the library's front desk and must meet the following requirements. All content must be suitable for public display. The notice must be written or printed on standard-quality paper with dimensions of either 8.5 in x 11 in or 5.5 in x 8.5 in. The desired start and end date for display should be written in the front bottom right corner. — [1] —. Any notices that do not meet these requirements will not be considered and will be discarded. — [2] —.

— [3] —. Submissions are now being accepted at the Mooringtown Library front desk. Please have the actual notice, in the format in which you would like it to appear, with you when you arrive. Within one business day, you will receive a call confirming that your notice has been added to the board. — [4] —.

Mooringtown Library
www.mooringtownlib.co.au`;

export const ETS_OFFICIAL_SAMPLE_META = {
  title: "ETS Official TOEIC® Sample Test · Full Listening & Reading (Form ST-05)",
  sourceUrl: "https://www.ets.org/toeic/test-takers/prepare.html",
  durationSeconds: 35 * 60,
};

export const ETS_OFFICIAL_QUESTIONS: EtsExamQuestion[] = [
  // ==================== PART 1: PHOTOGRAPHS (Items 1–2) ====================
  {
    id: "ets-1",
    itemNumber: 1,
    section: "LISTENING",
    part: 1,
    groupId: "ets-p1-1",
    imageUrl: "/ets/part1-q1.jpg",
    imageAlt: "ETS Part 1 Photograph #1 — A man shoveling gravel/soil into a wheelbarrow",
    audioLabel: "Part 1 · Question 1",
    hideOptionsDuringTest: true,
    audioLines: [
      { speaker: "Narrator", text: "Number 1. Look at the picture marked number 1 in your test book." },
      { speaker: "Woman (US)", text: "A. He's shoveling some soil." },
      { speaker: "Woman (US)", text: "B. He's moving a wheelbarrow." },
      { speaker: "Woman (US)", text: "C. He's cutting some grass." },
      { speaker: "Woman (US)", text: "D. He's planting a tree." },
    ],
    text: "Nghe 4 câu mô tả và chọn phương án miêu tả đúng nhất bức ảnh số 1.",
    options: {
      A: "He's shoveling some soil.",
      B: "He's moving a wheelbarrow.",
      C: "He's cutting some grass.",
      D: "He's planting a tree.",
    },
    correct: "A",
    explanation:
      'Người đàn ông đang dùng xẻng xúc đất/đá vào xe cút kít → "(A) He\'s shoveling some soil." Xe cút kít đang đứng yên nên loại (B).',
    tag: "part1.action_person",
  },
  {
    id: "ets-2",
    itemNumber: 2,
    section: "LISTENING",
    part: 1,
    groupId: "ets-p1-2",
    imageUrl: "/ets/part1-q2.jpg",
    imageAlt: "ETS Part 1 Photograph #2 — A woman plugging a power cord into a power strip",
    audioLabel: "Part 1 · Question 2",
    hideOptionsDuringTest: true,
    audioLines: [
      { speaker: "Narrator", text: "Number 2. Look at the picture marked number 2 in your test book." },
      { speaker: "Man (AU)", text: "A. A woman is putting on a pair of shoes." },
      { speaker: "Man (AU)", text: "B. A woman is dusting a television screen." },
      { speaker: "Man (AU)", text: "C. A woman is watching television." },
      { speaker: "Man (AU)", text: "D. A woman is plugging a power cord into an outlet." },
    ],
    text: "Nghe 4 câu mô tả và chọn phương án miêu tả đúng nhất bức ảnh số 2.",
    options: {
      A: "A woman is putting on a pair of shoes.",
      B: "A woman is dusting a television screen.",
      C: "A woman is watching television.",
      D: "A woman is plugging a power cord into an outlet.",
    },
    correct: "D",
    explanation:
      'Người phụ nữ đang cúi xuống cắm dây điện vào ổ cắm dưới kệ TV → "(D) A woman is plugging a power cord into an outlet."',
    tag: "part1.action_person",
  },

  // ==================== PART 2: QUESTION–RESPONSE (Items 7–10) ====================
  {
    id: "ets-7",
    itemNumber: 7,
    section: "LISTENING",
    part: 2,
    groupId: "ets-p2-7",
    audioLabel: "Part 2 · Question 7",
    hideOptionsDuringTest: true,
    audioLines: [
      { speaker: "Narrator", text: "Number 7." },
      { speaker: "Woman (UK)", text: "Where's the new fax machine?" },
      { speaker: "Man (CA)", text: "A. Next to the water fountain." },
      { speaker: "Man (CA)", text: "B. I'll send a fax tomorrow." },
      { speaker: "Man (CA)", text: "C. By Wednesday." },
    ],
    text: "Nghe câu hỏi và 3 câu trả lời (A, B, C), sau đó chọn phản hồi phù hợp nhất.",
    options: {
      A: "Next to the water fountain.",
      B: "I'll send a fax tomorrow.",
      C: "By Wednesday.",
    },
    correct: "A",
    explanation:
      'Câu hỏi "Where\'s the new fax machine?" hỏi vị trí → "(A) Next to the water fountain." (Bẫy lặp từ "fax" ở câu B).',
    tag: "part2.wh_where",
  },
  {
    id: "ets-8",
    itemNumber: 8,
    section: "LISTENING",
    part: 2,
    groupId: "ets-p2-8",
    audioLabel: "Part 2 · Question 8",
    hideOptionsDuringTest: true,
    audioLines: [
      { speaker: "Narrator", text: "Number 8." },
      { speaker: "Woman (UK)", text: "How well does Thomas play the violin?" },
      { speaker: "Man (CA)", text: "A. Sure, I really like it." },
      { speaker: "Man (CA)", text: "B. Oh, he's a professional." },
      { speaker: "Man (CA)", text: "C. I'll turn down the volume." },
    ],
    text: "Nghe câu hỏi và 3 câu trả lời (A, B, C), sau đó chọn phản hồi phù hợp nhất.",
    options: {
      A: "Sure, I really like it.",
      B: "Oh, he's a professional.",
      C: "I'll turn down the volume.",
    },
    correct: "B",
    explanation:
      'Câu hỏi "How well does Thomas play the violin?" hỏi trình độ chơi đàn → "(B) Oh, he\'s a professional." (Ông ấy chơi chuyên nghiệp).',
    tag: "part2.wh_how",
  },
  {
    id: "ets-9",
    itemNumber: 9,
    section: "LISTENING",
    part: 2,
    groupId: "ets-p2-9",
    audioLabel: "Part 2 · Question 9",
    hideOptionsDuringTest: true,
    audioLines: [
      { speaker: "Narrator", text: "Number 9." },
      { speaker: "Woman (US)", text: "Martin, are you driving to the client meeting?" },
      { speaker: "Man (AU)", text: "A. Oh, would you like a ride?" },
      { speaker: "Man (AU)", text: "B. Nice to meet you, too." },
      { speaker: "Man (AU)", text: "C. I thought it went well!" },
    ],
    text: "Nghe câu hỏi và 3 câu trả lời (A, B, C), sau đó chọn phản hồi phù hợp nhất.",
    options: {
      A: "Oh, would you like a ride?",
      B: "Nice to meet you, too.",
      C: "I thought it went well!",
    },
    correct: "A",
    explanation:
      'Câu trả lời gián tiếp điển hình Part 2: hỏi "Bạn có lái xe tới cuộc họp không?" → đáp lại bằng lời mời đi nhờ "(A) Oh, would you like a ride?".',
    tag: "part2.indirect_answer",
  },
  {
    id: "ets-10",
    itemNumber: 10,
    section: "LISTENING",
    part: 2,
    groupId: "ets-p2-10",
    audioLabel: "Part 2 · Question 10",
    hideOptionsDuringTest: true,
    audioLines: [
      { speaker: "Narrator", text: "Number 10." },
      { speaker: "Man (CA)", text: "Mariko announced that she's retiring in April." },
      { speaker: "Woman (US)", text: "A. How many did you count?" },
      { speaker: "Woman (US)", text: "B. I'm not tired at all." },
      { speaker: "Woman (US)", text: "C. Right, she's been here twenty-five years." },
    ],
    text: "Nghe câu trần thuật và 3 câu trả lời (A, B, C), sau đó chọn phản hồi phù hợp nhất.",
    options: {
      A: "How many did you count?",
      B: "I'm not tired at all.",
      C: "Right, she's been here twenty-five years.",
    },
    correct: "C",
    explanation:
      'Câu trần thuật về việc Mariko nghỉ hưu → "(C) Right, she\'s been here twenty-five years." (Bẫy phát âm giống: "retiring" vs "tired" ở B).',
    tag: "part2.statement_response",
  },

  // ==================== PART 3: CONVERSATIONS (Items 32–43) ====================
  {
    id: "ets-32",
    itemNumber: 32,
    section: "LISTENING",
    part: 3,
    groupId: "ets-p3-32",
    audioLabel: "Part 3 · Conversation 1 (Q32–34)",
    audioLines: P3_32_34_AUDIO,
    text: "Why is the woman calling?",
    options: {
      A: "To cancel an order",
      B: "To complain about a product",
      C: "To redeem a gift card",
      D: "To renew a warranty",
    },
    correct: "B",
    explanation:
      'Người phụ nữ mở đầu: "I\'m calling about a coffee machine... It stopped working even though I haven\'t had it for very long." → Phàn nàn về sản phẩm (B).',
    tag: "part3.purpose",
  },
  {
    id: "ets-33",
    itemNumber: 33,
    section: "LISTENING",
    part: 3,
    groupId: "ets-p3-32",
    audioLabel: "Part 3 · Conversation 1 (Q32–34)",
    audioLines: P3_32_34_AUDIO,
    text: "What does the man ask the woman about?",
    options: {
      A: "A model name",
      B: "A brand of coffee",
      C: "A catalog number",
      D: "A date of purchase",
    },
    correct: "D",
    explanation: 'Người đàn ông hỏi: "Do you know when you bought it?" → Ngày mua hàng (D).',
    tag: "part3.detail",
  },
  {
    id: "ets-34",
    itemNumber: 34,
    section: "LISTENING",
    part: 3,
    groupId: "ets-p3-32",
    audioLabel: "Part 3 · Conversation 1 (Q32–34)",
    audioLines: P3_32_34_AUDIO,
    text: "What does the man offer to do?",
    options: {
      A: "Provide a discount",
      B: "Send a free sample",
      C: "Extend a warranty",
      D: "Issue a refund",
    },
    correct: "A",
    explanation:
      'Người đàn ông đề nghị: "I can offer you a coupon for forty percent off your next purchase." → Giảm giá (A).',
    tag: "part3.offer",
  },
  {
    id: "ets-35",
    itemNumber: 35,
    section: "LISTENING",
    part: 3,
    groupId: "ets-p3-35",
    audioLabel: "Part 3 · Conversation 2 (Q35–37)",
    audioLines: P3_35_37_AUDIO,
    text: "Where do the speakers work?",
    options: {
      A: "At a hotel",
      B: "At a department store",
      C: "At a restaurant",
      D: "At a call center",
    },
    correct: "A",
    explanation:
      'Người đàn ông nhắc trực tiếp: "Don\'t you usually work at the hotel in the morning?" → Khách sạn (A).',
    tag: "part3.location",
  },
  {
    id: "ets-36",
    itemNumber: 36,
    section: "LISTENING",
    part: 3,
    groupId: "ets-p3-35",
    audioLabel: "Part 3 · Conversation 2 (Q35–37)",
    audioLines: P3_35_37_AUDIO,
    text: "What does the man ask about?",
    options: {
      A: "How many people have applied for a promotion",
      B: "If a manager is in the lobby",
      C: "Whether a position is available",
      D: "When new shifts will be assigned",
    },
    correct: "C",
    explanation:
      'Người đàn ông hỏi: "Oh, so there\'s a front-desk supervisor position open? ... Are they still accepting applications?" → Vị trí đang tuyển dụng (C).',
    tag: "part3.detail",
  },
  {
    id: "ets-37",
    itemNumber: 37,
    section: "LISTENING",
    part: 3,
    groupId: "ets-p3-35",
    audioLabel: "Part 3 · Conversation 2 (Q35–37)",
    audioLines: P3_35_37_AUDIO,
    text: "What does the woman say the man should be prepared to do?",
    options: {
      A: "Handle customer complaints",
      B: "Work within a budget",
      C: "Get to know local clients",
      D: "Work evening hours",
    },
    correct: "D",
    explanation:
      'Người phụ nữ nói: "if you don\'t mind working evening hours, I think you have a good chance at the job." → Làm ca tối (D).',
    tag: "part3.detail",
  },
  {
    id: "ets-38",
    itemNumber: 38,
    section: "LISTENING",
    part: 3,
    groupId: "ets-p3-38",
    audioLabel: "Part 3 · 3-Speaker Conversation (Q38–40)",
    audioLines: P3_38_40_AUDIO,
    text: "What is the conversation mainly about?",
    options: {
      A: "An enlargement of office space",
      B: "A move into a new market",
      C: "An increase in staff numbers",
      D: "A change in company leadership",
    },
    correct: "A",
    explanation:
      'Mở đầu cuộc hội thoại đề cập "the progress they\'ve made upstairs on the office expansion" → Mở rộng không gian văn phòng (A).',
    tag: "part3.main_idea",
  },
  {
    id: "ets-39",
    itemNumber: 39,
    section: "LISTENING",
    part: 3,
    groupId: "ets-p3-38",
    audioLabel: "Part 3 · 3-Speaker Conversation (Q38–40)",
    audioLines: P3_38_40_AUDIO,
    text: 'Why does the woman say, "I can\'t believe it"?',
    options: {
      A: "She strongly disagrees.",
      B: "She would like an explanation.",
      C: "She feels disappointed.",
      D: "She is happily surprised.",
    },
    correct: "D",
    explanation:
      'Sau câu khen "It looks great!", cô ấy nói "I know! I can\'t believe it! And the offices up there have amazing views" → Ngạc nhiên thích thú (D).',
    tag: "part3.implied_meaning",
  },
  {
    id: "ets-40",
    itemNumber: 40,
    section: "LISTENING",
    part: 3,
    groupId: "ets-p3-38",
    audioLabel: "Part 3 · 3-Speaker Conversation (Q38–40)",
    audioLines: P3_38_40_AUDIO,
    text: "What do the men imply about the company?",
    options: {
      A: "It was recently founded.",
      B: "It is planning to adjust salaries.",
      C: "It is in a good financial situation.",
      D: "It has offices in other countries.",
    },
    correct: "C",
    explanation:
      'Câu cuối: "Well, the company must be making good money if they\'re adding that space!" → Tình hình tài chính tốt (C).',
    tag: "part3.inference",
  },
  {
    id: "ets-41",
    itemNumber: 41,
    section: "LISTENING",
    part: 3,
    groupId: "ets-p3-41",
    audioLabel: "Part 3 · Conversation with Graphic (Q41–43)",
    audioLines: P3_41_43_AUDIO,
    graphicTable: P3_41_43_TABLE,
    text: "What does the woman ask the man to do?",
    options: {
      A: "Order some equipment",
      B: "Find a new vendor",
      C: "Repair a laptop",
      D: "Contact a job candidate",
    },
    correct: "A",
    explanation:
      'Cô ấy hỏi: "we\'ll need to set her up with a laptop and extra monitor. Can you place orders for those?" → Đặt mua thiết bị (A).',
    tag: "part3.request",
  },
  {
    id: "ets-42",
    itemNumber: 42,
    section: "LISTENING",
    part: 3,
    groupId: "ets-p3-41",
    audioLabel: "Part 3 · Conversation with Graphic (Q41–43)",
    audioLines: P3_41_43_AUDIO,
    graphicTable: P3_41_43_TABLE,
    text: "What problem does the man mention?",
    options: {
      A: "A designer has left the company.",
      B: "A supplier has increased its prices.",
      C: "A computer model has been discontinued.",
      D: "A departmental budget has been reduced.",
    },
    correct: "B",
    explanation:
      'Người đàn ông báo: "You know our vendor has raised their prices, right?" → Nhà cung cấp đã tăng giá (B).',
    tag: "part3.problem",
  },
  {
    id: "ets-43",
    itemNumber: 43,
    section: "LISTENING",
    part: 3,
    groupId: "ets-p3-41",
    audioLabel: "Part 3 · Conversation with Graphic (Q41–43)",
    audioLines: P3_41_43_AUDIO,
    graphicTable: P3_41_43_TABLE,
    text: "Look at the graphic. What size screen will the man order?",
    options: {
      A: "11 inches",
      B: "13 inches",
      C: "15 inches",
      D: "17 inches",
    },
    correct: "C",
    explanation:
      'Ngân sách tối đa là $1,000 và họ chọn màn hình lớn nhất trong ngân sách. Đối chiếu bảng giá: 15 inches ($999) là lớn nhất ≤ $1,000 (17 inches là $1,099 vượt ngân sách) → (C).',
    tag: "part3.graphic",
  },

  // ==================== PART 4: TALKS (Items 71–82) ====================
  {
    id: "ets-71",
    itemNumber: 71,
    section: "LISTENING",
    part: 4,
    groupId: "ets-p4-71",
    audioLabel: "Part 4 · Telephone Message (Q71–73)",
    audioLines: P4_71_73_AUDIO,
    text: "What does the speaker say about the repair?",
    options: {
      A: "It is not required.",
      B: "It has been finished early.",
      C: "It will be inexpensive.",
      D: "It is covered by a warranty.",
    },
    correct: "B",
    explanation:
      '"we got the part early, and I was able to finish the repair" → Hoàn thành sớm hơn dự kiến (B).',
    tag: "part4.detail",
  },
  {
    id: "ets-72",
    itemNumber: 72,
    section: "LISTENING",
    part: 4,
    groupId: "ets-p4-71",
    audioLabel: "Part 4 · Telephone Message (Q71–73)",
    audioLines: P4_71_73_AUDIO,
    text: "When can the listener pick up his car?",
    options: {
      A: "Today",
      B: "Tomorrow",
      C: "Next week",
      D: "In two weeks",
    },
    correct: "B",
    explanation:
      '"you\'re welcome to come get your car anytime tomorrow." → Ngày mai (B).',
    tag: "part4.detail",
  },
  {
    id: "ets-73",
    itemNumber: 73,
    section: "LISTENING",
    part: 4,
    groupId: "ets-p4-71",
    audioLabel: "Part 4 · Telephone Message (Q71–73)",
    audioLines: P4_71_73_AUDIO,
    text: "What does the speaker offer to do?",
    options: {
      A: "Look for a used part",
      B: "Refund the cost of a charge",
      C: "Send an invoice",
      D: "Arrange a ride",
    },
    correct: "D",
    explanation:
      '"If you need a ride to the shop tomorrow, let me know, and I can arrange one for you." → Sắp xếp xe đưa đón (D).',
    tag: "part4.offer",
  },
  {
    id: "ets-74",
    itemNumber: 74,
    section: "LISTENING",
    part: 4,
    groupId: "ets-p4-74",
    audioLabel: "Part 4 · Staff Briefing (Q74–76)",
    audioLines: P4_74_76_AUDIO,
    text: "What kind of business does the speaker work for?",
    options: {
      A: "A restaurant",
      B: "A supermarket",
      C: "A furniture store",
      D: "A fitness center",
    },
    correct: "A",
    explanation:
      '"before you start serving food, I want to let you know that the restaurant is a bit understaffed tonight." → Nhà hàng (A).',
    tag: "part4.location",
  },
  {
    id: "ets-75",
    itemNumber: 75,
    section: "LISTENING",
    part: 4,
    groupId: "ets-p4-74",
    audioLabel: "Part 4 · Staff Briefing (Q74–76)",
    audioLines: P4_74_76_AUDIO,
    text: "Why does the speaker assign extra work to the listeners?",
    options: {
      A: "A deadline is approaching.",
      B: "A staff member is unwell.",
      C: "Many customers are expected.",
      D: "Equipment needs to be unpacked.",
    },
    correct: "B",
    explanation:
      '"Tamara called me this afternoon to let me know that she has a cold." → Một nhân viên bị ốm (B).',
    tag: "part4.reason",
  },
  {
    id: "ets-76",
    itemNumber: 76,
    section: "LISTENING",
    part: 4,
    groupId: "ets-p4-74",
    audioLabel: "Part 4 · Staff Briefing (Q74–76)",
    audioLines: P4_74_76_AUDIO,
    text: "What does the speaker ask listeners to tell customers about?",
    options: {
      A: "New business hours",
      B: "Discount cards",
      C: "A special dish",
      D: "A holiday sale",
    },
    correct: "C",
    explanation:
      '"remember to tell each table of guests about our new menu special—it\'s a rice dish with assorted grilled vegetables." → Món ăn đặc biệt mới (C).',
    tag: "part4.detail",
  },
  {
    id: "ets-77",
    itemNumber: 77,
    section: "LISTENING",
    part: 4,
    groupId: "ets-p4-77",
    audioLabel: "Part 4 · Meeting Excerpt (Q77–79)",
    audioLines: P4_77_79_AUDIO,
    text: "What bothers the man about Torland Advertising?",
    options: {
      A: "Their failure to meet deadlines",
      B: "Their problems with staffing",
      C: "Their request to revise a contract",
      D: "Their focus on cost cutting",
    },
    correct: "D",
    explanation:
      '"They seem much more focused on cutting their costs than they are on providing good quality advertising for us." → Quá tập trung vào cắt giảm chi phí (D).',
    tag: "part4.speaker_purpose",
  },
  {
    id: "ets-78",
    itemNumber: 78,
    section: "LISTENING",
    part: 4,
    groupId: "ets-p4-77",
    audioLabel: "Part 4 · Meeting Excerpt (Q77–79)",
    audioLines: P4_77_79_AUDIO,
    text: 'What does the man mean when he says, "Here\'s the thing"?',
    options: {
      A: "He will demonstrate a product.",
      B: "He has forgotten a word.",
      C: "He has found what he was looking for.",
      D: "He will introduce a point to consider.",
    },
    correct: "D",
    explanation:
      'Cụm "Here\'s the thing" dùng để dẫn nhập một vấn đề quan trọng cần cân nhắc (nếu hủy hợp đồng vẫn phải trả tiền phần đã làm) → (D).',
    tag: "part4.implied_meaning",
  },
  {
    id: "ets-79",
    itemNumber: 79,
    section: "LISTENING",
    part: 4,
    groupId: "ets-p4-77",
    audioLabel: "Part 4 · Meeting Excerpt (Q77–79)",
    audioLines: P4_77_79_AUDIO,
    text: "What are the listeners asked to look at?",
    options: {
      A: "A design idea",
      B: "A business contract",
      C: "An advertisement",
      D: "A budget",
    },
    correct: "B",
    explanation: '"Please take a minute to look at this contract with me." → Bản hợp đồng (B).',
    tag: "part4.detail",
  },
  {
    id: "ets-80",
    itemNumber: 80,
    section: "LISTENING",
    part: 4,
    groupId: "ets-p4-80",
    audioLabel: "Part 4 · Talk with Program Graphic (Q80–82)",
    audioLines: P4_80_82_AUDIO,
    graphicTable: P4_80_82_TABLE,
    text: "Where most likely is the speaker?",
    options: {
      A: "At an award ceremony",
      B: "At a musical performance",
      C: "At a retirement celebration",
      D: "At a training seminar",
    },
    correct: "D",
    explanation:
      '"We\'re happy to see you all at this seminar this afternoon—we have a lot of useful information to cover." → Hội thảo đào tạo (D).',
    tag: "part4.location",
  },
  {
    id: "ets-81",
    itemNumber: 81,
    section: "LISTENING",
    part: 4,
    groupId: "ets-p4-80",
    audioLabel: "Part 4 · Talk with Program Graphic (Q80–82)",
    audioLines: P4_80_82_AUDIO,
    graphicTable: P4_80_82_TABLE,
    text: "What are listeners asked to do?",
    options: {
      A: "Stay seated during the break",
      B: "Carry their valuables with them",
      C: "Return any borrowed equipment",
      D: "Share printed programs with others",
    },
    correct: "B",
    explanation:
      '"do keep your money and phones or other small electronic devices with you. Don\'t leave them at the tables." → Mang theo đồ cá nhân giá trị (B).',
    tag: "part4.detail",
  },
  {
    id: "ets-82",
    itemNumber: 82,
    section: "LISTENING",
    part: 4,
    groupId: "ets-p4-80",
    audioLabel: "Part 4 · Talk with Program Graphic (Q80–82)",
    audioLines: P4_80_82_AUDIO,
    graphicTable: P4_80_82_TABLE,
    text: "Look at the graphic. Who will be the final presenter?",
    options: {
      A: "Ms. Carbajal",
      B: "Mr. Buteux",
      C: "Mr. Chambers",
      D: "Ms. Ohta",
    },
    correct: "C",
    explanation:
      'Trong bảng Program gốc, 2 diễn giả cuối là Mr. Chambers (3:00–3:50) và Ms. Ohta (3:55–4:45). Diễn giả thông báo hoán đổi giờ của 2 người cuối vì Ms. Ohta phải về sớm → Mr. Chambers sẽ là người trình bày cuối cùng (C).',
    tag: "part4.graphic",
  },

  // ==================== PART 5: INCOMPLETE SENTENCES (Items 101–105) ====================
  {
    id: "ets-101",
    itemNumber: 101,
    section: "READING",
    part: 5,
    groupId: "ets-p5-101",
    text: "Customer reviews indicate that many modern mobile devices are often unnecessarily _______.",
    options: {
      A: "complication",
      B: "complicates",
      C: "complicate",
      D: "complicated",
    },
    correct: "D",
    explanation:
      'Sau động từ "are" và trạng từ "unnecessarily" cần một tính từ bổ nghĩa cho chủ ngữ "modern mobile devices". "Complicated" (phức tạp) là tính từ phù hợp nhất.',
    tag: "part5.word_form",
  },
  {
    id: "ets-102",
    itemNumber: 102,
    section: "READING",
    part: 5,
    groupId: "ets-p5-102",
    text: "Jamal Nawzad has received top performance reviews _______ he joined the sales department two years ago.",
    options: {
      A: "despite",
      B: "except",
      C: "since",
      D: "during",
    },
    correct: "C",
    explanation:
      'Mệnh đề chính dùng thì hiện tại hoàn thành ("has received") và phía sau chỗ trống là một mệnh đề quá khứ đơn ("he joined...") → dùng liên từ "since" (kể từ khi).',
    tag: "part5.conjunction",
  },
  {
    id: "ets-103",
    itemNumber: 103,
    section: "READING",
    part: 5,
    groupId: "ets-p5-103",
    text: "Gyeon Corporation’s continuing education policy states that _______ learning new skills enhances creativity and focus.",
    options: {
      A: "regular",
      B: "regularity",
      C: "regulate",
      D: "regularly",
    },
    correct: "D",
    explanation:
      'Cụm danh động từ "learning new skills" (có tân ngữ đi kèm) cần trạng từ bổ nghĩa → chọn "regularly" (học kỹ năng mới một cách thường xuyên).',
    tag: "part5.word_form",
  },
  {
    id: "ets-104",
    itemNumber: 104,
    section: "READING",
    part: 5,
    groupId: "ets-p5-104",
    text: "Among _______ recognized at the company awards ceremony were senior business analyst Natalie Obi and sales associate Peter Comeau.",
    options: {
      A: "who",
      B: "whose",
      C: "they",
      D: "those",
    },
    correct: "D",
    explanation:
      'Sau giới từ "Among" cần đại từ tân ngữ/chỉ định đứng trước cụm phân từ rút gọn "recognized at..." → "those" (= those people who were recognized).',
    tag: "part5.pronoun",
  },
  {
    id: "ets-105",
    itemNumber: 105,
    section: "READING",
    part: 5,
    groupId: "ets-p5-105",
    text: "All clothing sold in Develyn’s Boutique is made from natural materials and contains no _______ dyes.",
    options: {
      A: "immediate",
      B: "synthetic",
      C: "reasonable",
      D: "assumed",
    },
    correct: "B",
    explanation:
      'Về ngữ nghĩa, quần áo làm từ "natural materials" (chất liệu tự nhiên) nên không chứa thuốc nhuộm nhân tạo/tổng hợp → "synthetic dyes".',
    tag: "part5.vocabulary",
  },

  // ==================== PART 6: TEXT COMPLETION (Items 131–134) ====================
  {
    id: "ets-131",
    itemNumber: 131,
    section: "READING",
    part: 6,
    groupId: "ets-p6-131",
    passageHeader: "E-mail · Pak Designs (Questions 131–134)",
    passage: PART6_PASSAGE,
    text: 'Select the best word for blank [131]: "...several training sessions for [131] _______ employees."',
    options: {
      A: "interest",
      B: "interests",
      C: "interested",
      D: "interesting",
    },
    correct: "C",
    explanation:
      'Cần tính từ chỉ cảm xúc/sự quan tâm của con người ("employees") → phân từ quá khứ "interested employees" (những nhân viên quan tâm).',
    tag: "part6.participle",
  },
  {
    id: "ets-132",
    itemNumber: 132,
    section: "READING",
    part: 6,
    groupId: "ets-p6-131",
    passageHeader: "E-mail · Pak Designs (Questions 131–134)",
    passage: PART6_PASSAGE,
    text: 'Select the best word for blank [132]: "...less experienced staff can quickly [132] _______ a deep understanding of the design process."',
    options: {
      A: "develop",
      B: "raise",
      C: "open",
      D: "complete",
    },
    correct: "A",
    explanation:
      'Cụm cố định (collocation) trong tiếng Anh công sở: "develop a deep understanding" (xây dựng/phát triển sự hiểu biết sâu sắc).',
    tag: "part6.collocation",
  },
  {
    id: "ets-133",
    itemNumber: 133,
    section: "READING",
    part: 6,
    groupId: "ets-p6-131",
    passageHeader: "E-mail · Pak Designs (Questions 131–134)",
    passage: PART6_PASSAGE,
    text: 'Select the best transition for blank [133]: "[133] _______, they can improve their ability to communicate effectively across divisions."',
    options: {
      A: "After all",
      B: "For",
      C: "Even so",
      D: "At the same time",
    },
    correct: "D",
    explanation:
      'Câu trước nói nhân viên nắm rõ quy trình thiết kế; câu này bổ sung thêm một lợi ích song song (cải thiện giao tiếp liên phòng ban) → "At the same time" (Đồng thời).',
    tag: "part6.transition",
  },
  {
    id: "ets-134",
    itemNumber: 134,
    section: "READING",
    part: 6,
    groupId: "ets-p6-131",
    passageHeader: "E-mail · Pak Designs (Questions 131–134)",
    passage: PART6_PASSAGE,
    text: "Select the best sentence for blank [134] at the end of the paragraph.",
    options: {
      A: "Let me explain our plans for on-site staff training.",
      B: "We hope that you will strongly consider joining us.",
      C: "Today’s training session will be postponed until Monday.",
      D: "This is the first in a series of such lectures.",
    },
    correct: "B",
    explanation:
      'Câu liền trước kêu gọi các trưởng nhóm giàu kinh nghiệm tham dự các buổi hội thảo ("urging experienced project leaders to attend..."), nên câu kết hợp lý nhất là lời mời gọi lịch sự (B).',
    tag: "part6.sentence_insertion",
  },

  // ==================== PART 7: READING COMPREHENSION (Items 149–151, 161–164) ====================
  {
    id: "ets-149",
    itemNumber: 149,
    section: "READING",
    part: 7,
    groupId: "ets-p7-149",
    passageHeader: "Article · Business News (Questions 149–151)",
    passage: PART7_ARTICLE_PASSAGE,
    text: "What is suggested about Mr. Benavidez?",
    options: {
      A: "He has hired Salinas Products to distribute his products.",
      B: "He has agreed to sell his business to Salinas Products.",
      C: "He has recently been hired as an employee of a school.",
      D: "He has been chosen to be the new president of Salinas Products.",
    },
    correct: "B",
    explanation:
      'Bài báo nêu rõ: "He ultimately made the decision to sell to Salinas without seeking other offers." → Ông đã đồng ý bán chuỗi nhà hàng cho Salinas Products.',
    tag: "part7.inference",
  },
  {
    id: "ets-150",
    itemNumber: 150,
    section: "READING",
    part: 7,
    groupId: "ets-p7-149",
    passageHeader: "Article · Business News (Questions 149–151)",
    passage: PART7_ARTICLE_PASSAGE,
    text: "According to the article, where is Mr. Benavidez from?",
    options: {
      A: "Cancún",
      B: "Veracruz",
      C: "Mexico City",
      D: "Puerto Vallarta",
    },
    correct: "A",
    explanation:
      'Đoạn 2 ghi trực tiếp: "He opened a small food stand in his hometown of Cancún."',
    tag: "part7.detail",
  },
  {
    id: "ets-151",
    itemNumber: 151,
    section: "READING",
    part: 7,
    groupId: "ets-p7-149",
    passageHeader: "Article · Business News (Questions 149–151)",
    passage: PART7_ARTICLE_PASSAGE,
    text: "What is indicated about the Pablo’s restaurant chain?",
    options: {
      A: "It was recently sold in an auction.",
      B: "It will soon change its name.",
      C: "It was founded 40 years ago.",
      D: "It operates in several countries.",
    },
    correct: "C",
    explanation:
      'Đoạn 2 nêu: "Mr. Benavidez started the business 40 years ago right after finishing school." (Các đáp án khác đều trái với bài: không đấu giá, giữ nguyên tên, chỉ hoạt động toàn quốc "nationwide").',
    tag: "part7.detail",
  },
  {
    id: "ets-161",
    itemNumber: 161,
    section: "READING",
    part: 7,
    groupId: "ets-p7-161",
    passageHeader: "Information · Mooringtown Library (Questions 161–164)",
    passage: PART7_NOTICE_PASSAGE,
    text: "What is indicated about advertising space on the Mooringtown Library notice board?",
    options: {
      A: "It is available at no charge.",
      B: "It can be used for any length of time.",
      C: "It is open to all area businesses.",
      D: "It is intended mainly for sporting events.",
    },
    correct: "A",
    explanation:
      'Đoạn 1 ghi "use the free advertising space" → đồng nghĩa paraphrase với "available at no charge" (miễn phí).',
    tag: "part7.paraphrase",
  },
  {
    id: "ets-162",
    itemNumber: 162,
    section: "READING",
    part: 7,
    groupId: "ets-p7-161",
    passageHeader: "Information · Mooringtown Library (Questions 161–164)",
    passage: PART7_NOTICE_PASSAGE,
    text: "What is NOT a stated requirement for a notice to be placed on the board?",
    options: {
      A: "It must meet certain size requirements.",
      B: "It must be marked with posting dates.",
      C: "It must be reviewed beforehand.",
      D: "It must be signed by a librarian.",
    },
    correct: "D",
    explanation:
      'Đoạn 2 yêu cầu kích thước giấy (A), ghi ngày đăng/kết thúc (B), và duyệt trước tại quầy lễ tân (C) — hoàn toàn không yêu cầu chữ ký của thủ thư (D).',
    tag: "part7.not_true",
  },
  {
    id: "ets-163",
    itemNumber: 163,
    section: "READING",
    part: 7,
    groupId: "ets-p7-161",
    passageHeader: "Information · Mooringtown Library (Questions 161–164)",
    passage: PART7_NOTICE_PASSAGE,
    text: "What should an advertiser bring to the library when making a submission?",
    options: {
      A: "An outline of proposed content",
      B: "A final version of the notice",
      C: "A completed submission form",
      D: "A letter from an organization",
    },
    correct: "B",
    explanation:
      'Đoạn 3 nêu: "Please have the actual notice, in the format in which you would like it to appear, with you when you arrive." → Bản hoàn chỉnh cuối cùng của tờ thông báo.',
    tag: "part7.detail",
  },
  {
    id: "ets-164",
    itemNumber: 164,
    section: "READING",
    part: 7,
    groupId: "ets-p7-161",
    passageHeader: "Information · Mooringtown Library (Questions 161–164)",
    passage: PART7_NOTICE_PASSAGE,
    text: 'In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong?\n"The name and telephone number of the person posting the notice must be clearly marked on the back."',
    options: {
      A: "[1]",
      B: "[2]",
      C: "[3]",
      D: "[4]",
    },
    correct: "A",
    explanation:
      'Ngay trước vị trí [1] là câu hướng dẫn ghi ngày tháng ở mặt trước ("front bottom right corner"), nên câu yêu cầu ghi tên và số điện thoại ở mặt sau ("on the back") khớp mạch logic ngay tại [1], trước câu cảnh báo "Any notices that do not meet these requirements...".',
    tag: "part7.sentence_insertion",
  },
];
