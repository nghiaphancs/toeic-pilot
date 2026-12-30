export interface EtsExamQuestion {
  id: string;
  itemNumber: number;
  part: 5 | 6 | 7;
  groupId: string;
  passageHeader?: string;
  passage?: string;
  text: string;
  options: Record<"A" | "B" | "C" | "D", string>;
  correct: "A" | "B" | "C" | "D";
  explanation: string;
  tag: string;
}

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
  title: "ETS Official TOEIC® Sample Test · Reading (Form ST-05)",
  sourceUrl: "https://www.ets.org/toeic/test-takers/prepare.html",
  durationSeconds: 20 * 60,
};

export const ETS_OFFICIAL_READING_QUESTIONS: EtsExamQuestion[] = [
  // PART 5 (Items 101–105)
  {
    id: "ets-101",
    itemNumber: 101,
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

  // PART 6 (Items 131–134)
  {
    id: "ets-131",
    itemNumber: 131,
    part: 6,
    groupId: "ets-p6-131",
    passageHeader: "E-mail · Pak Designs (Questions 131–134)",
    passage: PART6_PASSAGE,
    text: "Select the best word for blank [131]: \"...several training sessions for [131] _______ employees.\"",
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
    part: 6,
    groupId: "ets-p6-131",
    passageHeader: "E-mail · Pak Designs (Questions 131–134)",
    passage: PART6_PASSAGE,
    text: "Select the best word for blank [132]: \"...less experienced staff can quickly [132] _______ a deep understanding of the design process.\"",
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
    part: 6,
    groupId: "ets-p6-131",
    passageHeader: "E-mail · Pak Designs (Questions 131–134)",
    passage: PART6_PASSAGE,
    text: "Select the best transition for blank [133]: \"[133] _______, they can improve their ability to communicate effectively across divisions.\"",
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

  // PART 7 — Article (Items 149–151)
  {
    id: "ets-149",
    itemNumber: 149,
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

  // PART 7 — Notice (Items 161–164)
  {
    id: "ets-161",
    itemNumber: 161,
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

