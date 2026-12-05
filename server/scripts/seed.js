// Script seed dữ liệu mẫu
// Chạy: node scripts/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../src/models/User');
const { Test } = require('../src/models/Test');
const { Course } = require('../src/models/Course');
const ReadingPassage = require('../src/models/Reading');
const { WritingPrompt } = require('../src/models/Writing');
const { VocabTopic, VocabWord } = require('../src/models/Vocab');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: 'dau_toeic',
    serverSelectionTimeoutMS: 15000
  });
  console.log('✅ Đã kết nối MongoDB');
};

// ============ SEED DATA ============

const seedUsers = async () => {
  await User.deleteMany({});

  const adminPass = await bcrypt.hash('Admin@123', 10);
  const userPass = await bcrypt.hash('User@12345', 10);

  await User.insertMany([
    { fullName: 'Admin Hệ thống', email: 'admin@dautoeic.vn', password: adminPass, role: 'admin', level: 'advanced' },
    { fullName: 'Nguyễn Văn A', email: 'user1@example.com', password: userPass, role: 'user', level: 'intermediate' },
    { fullName: 'Trần Thị B', email: 'user2@example.com', password: userPass, role: 'user', level: 'elementary' }
  ]);
  console.log('✅ Seed users xong');
};

const seedTests = async () => {
  await Test.deleteMany({});

  await Test.insertMany([
    {
      title: 'TOEIC Reading Test 1 - Level Cơ Bản',
      titleVi: 'Đề Đọc Hiểu TOEIC 1 - Cơ Bản',
      description: 'Entry test for beginners',
      descriptionVi: 'Đề kiểm tra đầu vào dành cho người mới bắt đầu',
      level: 'beginner',
      duration: 30,
      tags: ['đầu vào', 'cơ bản', 'đọc hiểu'],
      questions: [
        {
          type: 'fill_blank_sentence',
          question: 'The meeting will be held _____ Monday morning.',
          questionVi: 'Cuộc họp sẽ được tổ chức vào sáng thứ Hai.',
          options: ['in', 'on', 'at', 'by'],
          correctAnswer: 'on',
          explanation: '"on" is used with specific days',
          explanationVi: '"on" được dùng với các ngày cụ thể trong tuần',
          points: 1, order: 1
        },
        {
          type: 'fill_blank_sentence',
          question: 'Please submit your report _____ the end of this week.',
          questionVi: 'Vui lòng nộp báo cáo trước cuối tuần này.',
          options: ['before', 'after', 'during', 'until'],
          correctAnswer: 'before',
          explanation: '"before" means prior to a deadline',
          explanationVi: '"before" có nghĩa là trước một thời hạn',
          points: 1, order: 2
        },
        {
          type: 'vocab_grammar',
          question: 'The company _____ new employees every quarter.',
          questionVi: 'Công ty tuyển dụng nhân viên mới mỗi quý.',
          options: ['hire', 'hires', 'hired', 'hiring'],
          correctAnswer: 'hires',
          explanation: 'Subject-verb agreement: The company (singular) + hires',
          explanationVi: 'Chủ ngữ số ít "The company" đi với động từ "hires"',
          points: 1, order: 3
        },
        {
          type: 'reading_comprehension',
          passage: 'To: All Staff\nFrom: Human Resources\nSubject: Annual Company Picnic\n\nWe are pleased to announce our Annual Company Picnic on Saturday, June 15th at Riverside Park. The event starts at 11 AM and ends at 4 PM. Food, games, and prizes will be provided. Families are welcome. Please RSVP by June 10th.',
          question: 'What time does the event end?',
          questionVi: 'Sự kiện kết thúc lúc mấy giờ?',
          options: ['11 AM', '12 PM', '4 PM', '6 PM'],
          correctAnswer: '4 PM',
          explanation: 'The memo states the event ends at 4 PM',
          explanationVi: 'Email nêu rõ sự kiện kết thúc lúc 4 chiều',
          points: 1, order: 4
        },
        {
          type: 'reading_comprehension',
          passage: 'To: All Staff\nFrom: Human Resources\nSubject: Annual Company Picnic\n\nWe are pleased to announce our Annual Company Picnic on Saturday, June 15th at Riverside Park. The event starts at 11 AM and ends at 4 PM. Food, games, and prizes will be provided. Families are welcome. Please RSVP by June 10th.',
          question: 'By what date should employees RSVP?',
          questionVi: 'Nhân viên cần phản hồi trước ngày nào?',
          options: ['June 10th', 'June 15th', 'June 1st', 'June 20th'],
          correctAnswer: 'June 10th',
          explanation: 'The memo states "Please RSVP by June 10th"',
          explanationVi: 'Email nêu rõ "Vui lòng phản hồi trước ngày 10 tháng 6"',
          points: 1, order: 5
        },
        {
          type: 'true_false',
          passage: 'GreenFresh Organic Market will be closed on December 25th and 26th for the Christmas holiday. We will reopen on December 27th with extended hours from 7 AM to 10 PM to serve you better.',
          question: 'GreenFresh will be open on December 25th.',
          questionVi: 'GreenFresh sẽ mở cửa vào ngày 25 tháng 12.',
          options: ['True', 'False', 'Not Given'],
          correctAnswer: 'False',
          explanation: 'The passage says the market will be CLOSED on December 25th',
          explanationVi: 'Đoạn văn cho biết cửa hàng SẼ ĐÓNG CỬA vào ngày 25 tháng 12',
          points: 1, order: 6
        },
        {
          type: 'short_writing',
          question: 'Write a short email (30-50 words) to your manager requesting a day off next Friday.',
          questionVi: 'Viết một email ngắn (30-50 từ) gửi cho quản lý của bạn để xin nghỉ phép vào thứ Sáu tuần tới.',
          writingPrompt: 'Email xin nghỉ phép',
          sampleAnswer: 'Dear Mr./Ms. [Name],\n\nI would like to request a day off on Friday, [date]. I have a personal matter to attend to and have ensured my current tasks are on schedule.\n\nThank you for your consideration.\n\nBest regards,\n[Your Name]',
          points: 2, order: 7
        }
      ]
    },
    {
      title: 'TOEIC Reading Test 2 - Level Trung Cấp',
      titleVi: 'Đề Đọc Hiểu TOEIC 2 - Trung Cấp',
      description: 'Intermediate level test',
      descriptionVi: 'Đề kiểm tra trình độ trung cấp',
      level: 'intermediate',
      duration: 45,
      tags: ['trung cấp', 'đọc hiểu', 'ngữ pháp'],
      questions: [
        {
          type: 'fill_blank_passage',
          passage: 'Globalization has _____(1) many opportunities for businesses to expand into new markets. Companies that _____(2) to succeed must adapt to local cultures while maintaining their core values.',
          question: 'Choose the best word for blank (1):',
          questionVi: 'Chọn từ phù hợp nhất cho chỗ trống (1):',
          options: ['created', 'creates', 'creating', 'creation'],
          correctAnswer: 'created',
          explanation: 'Present perfect "has created" is correct here',
          explanationVi: 'Thì hiện tại hoàn thành "has created" phù hợp với ngữ cảnh',
          blankPosition: 1, points: 1, order: 1
        },
        {
          type: 'fill_blank_passage',
          passage: 'Globalization has created many opportunities for businesses to expand into new markets. Companies that _____(2) to succeed must adapt to local cultures while maintaining their core values.',
          question: 'Choose the best word for blank (2):',
          questionVi: 'Chọn từ phù hợp nhất cho chỗ trống (2):',
          options: ['want', 'wanting', 'wanted', 'wants'],
          correctAnswer: 'want',
          explanation: 'Relative clause "that want" (companies = plural)',
          explanationVi: 'Mệnh đề quan hệ "that want" vì chủ ngữ "companies" là số nhiều',
          blankPosition: 2, points: 1, order: 2
        },
        {
          type: 'reading_comprehension',
          passage: `MEMORANDUM
TO: All Department Managers
FROM: CEO Office
DATE: November 1
RE: Q4 Budget Review

Please be advised that all departments must submit their Q4 budget reports by November 15. Reports should include: actual expenditures vs. projected budget, variance analysis, and recommendations for Q1 of next year. Departments with over 10% budget overrun must provide a detailed explanation. Contact the finance department if you have questions.`,
          question: 'What is the deadline for submitting Q4 budget reports?',
          questionVi: 'Hạn chót nộp báo cáo ngân sách Q4 là khi nào?',
          options: ['October 15', 'November 1', 'November 15', 'December 1'],
          correctAnswer: 'November 15',
          explanation: 'The memo states reports must be submitted by November 15',
          explanationVi: 'Thông báo ghi rõ báo cáo phải nộp trước ngày 15 tháng 11',
          points: 1, order: 3
        },
        {
          type: 'reading_comprehension',
          passage: `MEMORANDUM
TO: All Department Managers
FROM: CEO Office
DATE: November 1
RE: Q4 Budget Review

Please be advised that all departments must submit their Q4 budget reports by November 15. Reports should include: actual expenditures vs. projected budget, variance analysis, and recommendations for Q1 of next year. Departments with over 10% budget overrun must provide a detailed explanation. Contact the finance department if you have questions.`,
          question: 'Which departments must provide detailed explanation?',
          questionVi: 'Phòng ban nào phải cung cấp giải trình chi tiết?',
          options: ['All departments', 'Only the finance department', 'Departments with over 10% budget overrun', 'CEO office only'],
          correctAnswer: 'Departments with over 10% budget overrun',
          explanation: 'Only departments with over 10% budget overrun need detailed explanation',
          explanationVi: 'Chỉ những phòng ban vượt ngân sách hơn 10% mới cần giải trình',
          points: 1, order: 4
        },
        {
          type: 'vocab_grammar',
          question: 'The proposal was _____ rejected by the board of directors.',
          questionVi: 'Đề xuất đã bị hội đồng quản trị từ chối một cách dứt khoát.',
          options: ['decisive', 'decision', 'decidedly', 'decided'],
          correctAnswer: 'decidedly',
          explanation: 'An adverb "decidedly" is needed to modify the past participle "rejected"',
          explanationVi: 'Cần trạng từ "decidedly" để bổ nghĩa cho phân từ quá khứ "rejected"',
          points: 1, order: 5
        }
      ]
    },
    {
      title: 'Bài Kiểm Tra Từ Vựng & Ngữ Pháp TOEIC',
      titleVi: 'Bài Kiểm Tra Từ Vựng & Ngữ Pháp TOEIC',
      description: 'Vocabulary and grammar focused test',
      descriptionVi: 'Bài kiểm tra tập trung vào từ vựng và ngữ pháp TOEIC',
      level: 'elementary',
      duration: 20,
      tags: ['từ vựng', 'ngữ pháp'],
      questions: [
        {
          type: 'vocab_grammar',
          question: 'The _____ of the new product exceeded expectations.',
          options: ['perform', 'performance', 'performed', 'performer'],
          correctAnswer: 'performance',
          explanation: 'Noun "performance" is needed as the subject',
          explanationVi: 'Cần danh từ "performance" làm chủ ngữ',
          points: 1, order: 1
        },
        {
          type: 'vocab_grammar',
          question: 'Please ensure all documents are _____ before the meeting.',
          options: ['distributes', 'distributing', 'distributed', 'distribute'],
          correctAnswer: 'distributed',
          explanation: 'Passive voice: "are distributed" (past participle)',
          explanationVi: 'Dạng bị động: "are distributed" (phân từ quá khứ)',
          points: 1, order: 2
        },
        {
          type: 'vocab_grammar',
          question: 'The company decided to _____ its operations to Southeast Asia.',
          options: ['expand', 'expansion', 'expansive', 'expanded'],
          correctAnswer: 'expand',
          explanation: 'Infinitive "to expand" follows "decided to"',
          explanationVi: 'Động từ nguyên mẫu "to expand" theo sau "decided to"',
          points: 1, order: 3
        },
        {
          type: 'vocab_grammar',
          question: 'The _____ conference will feature speakers from 20 countries.',
          options: ['annual', 'annually', 'annuals', 'annualize'],
          correctAnswer: 'annual',
          explanation: 'Adjective "annual" modifies the noun "conference"',
          explanationVi: 'Tính từ "annual" bổ nghĩa cho danh từ "conference"',
          points: 1, order: 4
        },
        {
          type: 'vocab_grammar',
          question: 'All employees are _____ to attend the safety training.',
          options: ['require', 'required', 'requiring', 'requirement'],
          correctAnswer: 'required',
          explanation: 'Passive: "are required" means it is mandatory',
          explanationVi: 'Dạng bị động: "are required" nghĩa là bắt buộc',
          points: 1, order: 5
        }
      ]
    }
  ]);
  console.log('✅ Seed tests xong');
};

const seedCourses = async () => {
  await Course.deleteMany({});

  await Course.insertMany([
    {
      title: 'TOEIC Reading Foundations',
      description: 'Khóa học nền tảng kỹ năng đọc hiểu TOEIC dành cho người mới bắt đầu',
      level: 'beginner',
      skill: 'reading',
      objectives: [
        'Nắm vững cấu trúc bài thi TOEIC Reading',
        'Hiểu các dạng câu hỏi Part 5, 6, 7',
        'Phát triển từ vựng cơ bản trong kinh doanh',
        'Đạt điểm Reading từ 200-350'
      ],
      minScore: 0,
      maxScore: 40,
      modules: [
        {
          title: 'Chương 1: Giới thiệu TOEIC Reading',
          order: 1,
          lessons: [
            {
              title: 'TOEIC Reading là gì?',
              description: 'Tổng quan về bài thi TOEIC Reading',
              content: `# TOEIC Reading là gì?

TOEIC Reading gồm 100 câu hỏi, thời gian làm bài 75 phút, chia thành 3 phần:

## Part 5 - Incomplete Sentences (40 câu)
Điền từ vào chỗ trống trong câu đơn. Kiểm tra ngữ pháp và từ vựng.

**Ví dụ:**
> The meeting was _____ due to the bad weather.
> (A) cancel  (B) cancelled  (C) cancellation  (D) cancelling

**Đáp án: (B) cancelled** - Dạng bị động, dùng past participle

## Part 6 - Text Completion (16 câu)
Điền từ vào đoạn văn ngắn (thư, email, thông báo). Mỗi đoạn 4 chỗ trống.

## Part 7 - Reading Comprehension (54 câu)
Đọc hiểu các văn bản: email, thông báo, bài báo, biểu đồ... trả lời câu hỏi.

## Chiến lược làm bài
1. Part 5: Làm nhanh, không dành quá 30 giây/câu
2. Part 6: Đọc toàn bộ đoạn trước khi điền
3. Part 7: Đọc câu hỏi trước, sau đó tìm thông tin trong bài`,
              examples: [
                { english: 'The report will be submitted tomorrow.', vietnamese: 'Báo cáo sẽ được nộp vào ngày mai.' },
                { english: 'Please contact us at your earliest convenience.', vietnamese: 'Vui lòng liên hệ với chúng tôi khi bạn có thể.' }
              ],
              exercises: [
                { question: 'TOEIC Reading có bao nhiêu câu hỏi?', options: ['50', '75', '100', '120'], correctAnswer: '100', explanation: 'TOEIC Reading gồm 100 câu hỏi (Part 5: 40, Part 6: 16, Part 7: 54)' }
              ],
              duration: 20, order: 1
            },
            {
              title: 'Từ vựng kinh doanh cơ bản',
              description: 'Các từ vựng thường gặp trong TOEIC Reading',
              content: `# Từ vựng kinh doanh cơ bản

## Nhóm 1: Từ vựng văn phòng

| Từ | Phiên âm | Nghĩa |
|---|---|---|
| submit | /səbˈmɪt/ | nộp, gửi |
| deadline | /ˈdedlaɪn/ | hạn chót |
| agenda | /əˈdʒendə/ | chương trình nghị sự |
| approve | /əˈpruːv/ | phê duyệt |
| postpone | /poʊstˈpoʊn/ | hoãn lại |

## Nhóm 2: Từ vựng thương mại

| Từ | Phiên âm | Nghĩa |
|---|---|---|
| invoice | /ˈɪnvɔɪs/ | hóa đơn |
| purchase order | /ˈpɜːrtʃəs ˈɔːrdər/ | đơn đặt hàng |
| shipment | /ˈʃɪpmənt/ | lô hàng |
| discount | /ˈdɪskaʊnt/ | giảm giá |
| warranty | /ˈwɔːrənti/ | bảo hành |`,
              exercises: [
                { question: 'What does "deadline" mean?', options: ['Hạn chót', 'Người chết', 'Đường thẳng', 'Cuối ngày'], correctAnswer: 'Hạn chót', explanation: '"Deadline" là hạn chót - thời điểm phải hoàn thành công việc' }
              ],
              duration: 25, order: 2
            }
          ]
        },
        {
          title: 'Chương 2: Part 5 - Điền từ vào câu',
          order: 2,
          lessons: [
            {
              title: 'Nhận dạng loại từ (Word Form)',
              description: 'Cách nhận dạng danh từ, động từ, tính từ, trạng từ',
              content: `# Nhận dạng loại từ trong Part 5

## Quy tắc nhận dạng

### 1. Danh từ (Noun) - N
Đứng sau: a, an, the, my, his, their... hoặc làm chủ ngữ, tân ngữ.
**Đuôi thường gặp:** -tion, -ment, -ance, -ity, -ness, -er, -or

### 2. Động từ (Verb) - V  
Sau chủ ngữ, có thể chia theo thì.
**Lưu ý:** Kiểm tra chủ ngữ số ít/nhiều, thì của câu.

### 3. Tính từ (Adjective) - Adj
Đứng trước danh từ hoặc sau be, seem, become, feel...
**Đuôi thường gặp:** -ful, -less, -ive, -al, -ous, -able

### 4. Trạng từ (Adverb) - Adv
Bổ nghĩa cho động từ, tính từ, trạng từ khác.
**Đuôi thường gặp:** -ly`,
              exercises: [
                { question: 'The _____ of the project was delayed. (perform)', options: ['perform', 'performance', 'performed', 'performing'], correctAnswer: 'performance', explanation: 'Cần danh từ "performance" đứng sau mạo từ "the"' },
                { question: 'Please _____ the form completely. (complete)', options: ['complete', 'completely', 'completion', 'completed'], correctAnswer: 'complete', explanation: 'Sau "please" dùng động từ nguyên thể "complete"' }
              ],
              duration: 30, order: 1
            }
          ]
        }
      ]
    },
    {
      title: 'TOEIC Writing Essentials',
      description: 'Khóa học kỹ năng viết TOEIC từ cơ bản đến nâng cao',
      level: 'intermediate',
      skill: 'writing',
      objectives: [
        'Viết email chuyên nghiệp bằng tiếng Anh',
        'Nắm vững cấu trúc câu và đoạn văn',
        'Mở rộng vốn từ vựng viết lách',
        'Cải thiện ngữ pháp trong văn viết'
      ],
      minScore: 50,
      maxScore: 100,
      modules: [
        {
          title: 'Chương 1: Email chuyên nghiệp',
          order: 1,
          lessons: [
            {
              title: 'Cấu trúc email trong TOEIC',
              description: 'Học cách viết email chuẩn TOEIC',
              content: `# Cấu trúc Email Chuyên Nghiệp

## Cấu trúc cơ bản

\`\`\`
Subject: [Tiêu đề ngắn gọn, rõ ràng]

Dear [Name/Mr./Ms. Last Name],

[Mở đầu - giới thiệu mục đích]

[Thân bài - nội dung chính]

[Kết thúc - hành động mong muốn]

Best regards/Sincerely,
[Tên]
[Chức vụ]
\`\`\`

## Cụm từ mở đầu hữu ích

| Mục đích | Cụm từ |
|---|---|
| Viết để hỏi | I am writing to inquire about... |
| Viết để thông báo | I am writing to inform you that... |
| Trả lời email | In response to your email dated... |
| Yêu cầu | I would like to request... |

## Cụm từ kết thúc

- Please feel free to contact me if you need further information.
- I look forward to hearing from you.
- Thank you for your time and consideration.`,
              exercises: [
                { question: 'Cụm từ nào dùng để bắt đầu email hỏi thông tin?', options: ['I am writing to inform', 'I am writing to inquire', 'Please be advised', 'As requested'], correctAnswer: 'I am writing to inquire', explanation: '"I am writing to inquire about" dùng khi muốn hỏi/xin thông tin' }
              ],
              duration: 25, order: 1
            },
            {
              title: 'Từ vựng viết email',
              description: 'Từ vựng và cụm từ chuyên dụng trong email công việc',
              content: `# Từ vựng Viết Email Công Việc

## Động từ chuyên dụng

| Từ | Nghĩa | Ví dụ |
|---|---|---|
| attach | đính kèm | Please find the document attached. |
| forward | chuyển tiếp | I will forward your email to the manager. |
| cc | gửi kèm | I've cc'd Sarah on this email. |
| follow up | theo dõi/nhắc lại | I am following up on my previous email. |
| clarify | làm rõ | Could you please clarify the requirements? |

## Tính từ mô tả mức độ khẩn

- **urgent** - khẩn cấp
- **immediate** - ngay lập tức  
- **at your earliest convenience** - khi bạn có thể sớm nhất
- **at your earliest opportunity** - khi có cơ hội sớm nhất`,
              exercises: [],
              duration: 20, order: 2
            }
          ]
        }
      ]
    }
  ]);
  console.log('✅ Seed courses xong');
};

const seedReadings = async () => {
  await ReadingPassage.deleteMany({});

  await ReadingPassage.insertMany([
    {
      title: 'Company Announcement: Office Relocation',
      titleVi: 'Thông báo công ty: Chuyển văn phòng',
      topic: 'announcement',
      level: 'beginner',
      paragraphs: [
        {
          english: 'We are pleased to announce that our company will be moving to a new office location on January 15th. The new office is located at 123 Business Avenue, Suite 500, Downtown.',
          vietnamese: 'Chúng tôi vui mừng thông báo rằng công ty sẽ chuyển đến địa điểm văn phòng mới vào ngày 15 tháng 1. Văn phòng mới tọa lạc tại 123 Business Avenue, Suite 500, khu Trung tâm.'
        },
        {
          english: 'The new location offers more space for our growing team, modern facilities, and better transportation connections. We will continue to operate at our current location until January 14th.',
          vietnamese: 'Địa điểm mới cung cấp nhiều không gian hơn cho đội ngũ đang phát triển của chúng tôi, cơ sở vật chất hiện đại và kết nối giao thông tốt hơn. Chúng tôi sẽ tiếp tục hoạt động tại địa điểm hiện tại cho đến ngày 14 tháng 1.'
        }
      ],
      questions: [
        {
          question: 'When will the company move to the new office?',
          questionVi: 'Khi nào công ty sẽ chuyển đến văn phòng mới?',
          options: ['January 1st', 'January 14th', 'January 15th', 'January 20th'],
          correctAnswer: 'January 15th',
          explanation: 'The announcement states the move will happen on January 15th',
          explanationVi: 'Thông báo ghi rõ sẽ chuyển vào ngày 15 tháng 1',
          order: 1
        },
        {
          question: 'What is mentioned as a benefit of the new location?',
          questionVi: 'Điều gì được đề cập là lợi ích của địa điểm mới?',
          options: ['Lower rent', 'Modern facilities', 'Free parking', 'Better cafeteria'],
          correctAnswer: 'Modern facilities',
          explanation: 'The passage mentions "modern facilities" as a benefit',
          explanationVi: 'Đoạn văn đề cập "cơ sở vật chất hiện đại" là một lợi ích',
          order: 2
        }
      ],
      keyWords: [
        { word: 'relocate', phonetic: '/riːˈloʊkeɪt/', partOfSpeech: 'verb', meaning: 'chuyển địa điểm', example: 'The company will relocate next month.' },
        { word: 'facility', phonetic: '/fəˈsɪlɪti/', partOfSpeech: 'noun', meaning: 'cơ sở vật chất', example: 'The new office has excellent facilities.' }
      ]
    },
    {
      title: 'Business Email: Product Inquiry',
      titleVi: 'Email kinh doanh: Hỏi thông tin sản phẩm',
      topic: 'email',
      level: 'elementary',
      paragraphs: [
        {
          english: 'Subject: Inquiry About Your Premium Office Furniture Collection\n\nDear Sales Team,\n\nI am writing to inquire about your premium office furniture collection advertised in this month\'s Business Interiors Magazine.',
          vietnamese: 'Tiêu đề: Hỏi về Bộ sưu tập Nội thất Văn phòng Cao cấp của Quý công ty\n\nKính gửi Đội ngũ Kinh doanh,\n\nTôi viết thư này để hỏi về bộ sưu tập nội thất văn phòng cao cấp được quảng cáo trên số tạp chí Business Interiors tháng này.'
        },
        {
          english: 'We are planning to renovate our office and are interested in purchasing approximately 20 workstations, 5 conference tables, and 50 ergonomic chairs. Could you please provide a detailed price list and information about bulk order discounts?',
          vietnamese: 'Chúng tôi đang lên kế hoạch cải tạo văn phòng và quan tâm đến việc mua khoảng 20 bàn làm việc, 5 bàn hội nghị và 50 ghế tiện ích công thái học. Bạn có thể cung cấp bảng giá chi tiết và thông tin về chiết khấu đơn hàng lớn không?'
        }
      ],
      questions: [
        {
          question: 'Why is the writer sending this email?',
          questionVi: 'Tại sao người viết gửi email này?',
          options: ['To complain about a product', 'To inquire about products and prices', 'To return damaged goods', 'To cancel an order'],
          correctAnswer: 'To inquire about products and prices',
          explanation: 'The writer is inquiring about furniture and asking for prices and discounts',
          explanationVi: 'Người viết đang hỏi thông tin về nội thất và xin bảng giá, chiết khấu',
          order: 1
        },
        {
          question: 'How many ergonomic chairs does the writer want to purchase?',
          questionVi: 'Người viết muốn mua bao nhiêu ghế công thái học?',
          options: ['20', '30', '50', '5'],
          correctAnswer: '50',
          explanation: 'The email mentions "50 ergonomic chairs"',
          explanationVi: 'Email đề cập "50 ghế tiện ích công thái học"',
          order: 2
        }
      ],
      keyWords: [
        { word: 'inquiry', phonetic: '/ˈɪŋkwəri/', partOfSpeech: 'noun', meaning: 'sự hỏi thăm, thư hỏi thông tin', example: 'We received your inquiry yesterday.' },
        { word: 'bulk order', phonetic: '/bʌlk ˈɔːrdər/', partOfSpeech: 'phrase', meaning: 'đơn hàng số lượng lớn', example: 'We offer discounts for bulk orders.' }
      ]
    },
    {
      title: 'Advertisement: TechPro Software Solutions',
      titleVi: 'Quảng cáo: Giải pháp phần mềm TechPro',
      topic: 'advertisement',
      level: 'elementary',
      paragraphs: [
        {
          english: 'TechPro Software Solutions — Transforming Your Business\n\nAre you looking for a comprehensive business management system? TechPro offers an all-in-one solution for inventory management, customer relationship management (CRM), and financial reporting.',
          vietnamese: 'TechPro Software Solutions — Chuyển đổi doanh nghiệp của bạn\n\nBạn đang tìm kiếm một hệ thống quản lý doanh nghiệp toàn diện? TechPro cung cấp giải pháp tất cả trong một cho quản lý kho, quản lý quan hệ khách hàng (CRM) và báo cáo tài chính.'
        },
        {
          english: 'Special Offer: Sign up before December 31st and receive a 30% discount on annual subscriptions. Features include: 24/7 customer support, cloud storage, automatic updates, and training sessions for your team. Visit www.techpro.com or call 1-800-TECHPRO.',
          vietnamese: 'Ưu đãi đặc biệt: Đăng ký trước ngày 31 tháng 12 và nhận giảm giá 30% cho gói đăng ký hàng năm. Tính năng bao gồm: hỗ trợ khách hàng 24/7, lưu trữ đám mây, cập nhật tự động và buổi đào tạo cho nhóm của bạn. Truy cập www.techpro.com hoặc gọi 1-800-TECHPRO.'
        }
      ],
      questions: [
        {
          question: 'What discount is offered for signing up before December 31st?',
          questionVi: 'Mức giảm giá nào được cung cấp khi đăng ký trước ngày 31 tháng 12?',
          options: ['10%', '20%', '30%', '50%'],
          correctAnswer: '30%',
          explanation: 'The advertisement states "30% discount on annual subscriptions"',
          explanationVi: 'Quảng cáo ghi "giảm 30% cho gói đăng ký hàng năm"',
          order: 1
        },
        {
          question: 'Which of the following is NOT mentioned as a feature?',
          questionVi: 'Điều nào sau đây KHÔNG được đề cập là tính năng?',
          options: ['24/7 customer support', 'Cloud storage', 'Free hardware', 'Automatic updates'],
          correctAnswer: 'Free hardware',
          explanation: 'Free hardware is not mentioned; the ad mentions support, cloud storage, and updates',
          explanationVi: 'Phần cứng miễn phí không được đề cập; quảng cáo chỉ nêu hỗ trợ, lưu trữ đám mây và cập nhật',
          order: 2
        }
      ]
    },
    {
      title: 'Business Article: Remote Work Trends',
      titleVi: 'Bài báo: Xu hướng làm việc từ xa',
      topic: 'article',
      level: 'intermediate',
      paragraphs: [
        {
          english: 'Remote work has transformed from a temporary solution into a permanent fixture in modern business culture. A recent survey of 5,000 companies across 30 countries revealed that 67% now offer some form of remote or hybrid working arrangements.',
          vietnamese: 'Làm việc từ xa đã chuyển đổi từ giải pháp tạm thời thành một yếu tố cố định trong văn hóa kinh doanh hiện đại. Một cuộc khảo sát gần đây với 5.000 công ty trên 30 quốc gia cho thấy 67% hiện cung cấp một số hình thức làm việc từ xa hoặc kết hợp.'
        },
        {
          english: 'The productivity data has been largely positive. Companies report an average 13% increase in productivity among remote workers, attributed to fewer commuting hours and reduced workplace distractions. However, challenges remain in maintaining team cohesion and company culture.',
          vietnamese: 'Dữ liệu năng suất phần lớn là tích cực. Các công ty báo cáo mức tăng năng suất trung bình 13% trong số nhân viên làm việc từ xa, được cho là do ít giờ đi lại hơn và giảm phiền nhiễu tại nơi làm việc. Tuy nhiên, những thách thức vẫn còn trong việc duy trì sự gắn kết nhóm và văn hóa công ty.'
        },
        {
          english: 'Looking ahead, experts predict that the future of work will be predominantly hybrid, with employees spending 2-3 days per week in the office and the remainder working remotely. This model aims to balance flexibility with the benefits of face-to-face collaboration.',
          vietnamese: 'Nhìn về phía trước, các chuyên gia dự đoán rằng tương lai của công việc sẽ chủ yếu là kết hợp, với nhân viên dành 2-3 ngày mỗi tuần tại văn phòng và phần còn lại làm việc từ xa. Mô hình này nhằm cân bằng sự linh hoạt với lợi ích của sự hợp tác trực tiếp.'
        }
      ],
      questions: [
        {
          question: 'According to the survey, what percentage of companies offer remote or hybrid work?',
          questionVi: 'Theo cuộc khảo sát, bao nhiêu phần trăm công ty cung cấp làm việc từ xa hoặc kết hợp?',
          options: ['37%', '57%', '67%', '77%'],
          correctAnswer: '67%',
          explanation: 'The article states "67% now offer some form of remote or hybrid working"',
          explanationVi: 'Bài báo cho biết "67% hiện cung cấp một số hình thức làm việc từ xa hoặc kết hợp"',
          order: 1
        },
        {
          question: 'What is cited as a reason for increased productivity?',
          questionVi: 'Điều gì được nêu là lý do tăng năng suất?',
          options: ['Better technology', 'Fewer commuting hours', 'Higher salaries', 'Better managers'],
          correctAnswer: 'Fewer commuting hours',
          explanation: 'The article attributes productivity gains to "fewer commuting hours"',
          explanationVi: 'Bài báo cho rằng tăng năng suất là do "ít giờ đi lại hơn"',
          order: 2
        },
        {
          question: 'How many days per week do experts predict employees will work in-office in the future?',
          questionVi: 'Các chuyên gia dự đoán nhân viên sẽ làm việc tại văn phòng bao nhiêu ngày mỗi tuần trong tương lai?',
          options: ['1-2 days', '2-3 days', '3-4 days', '4-5 days'],
          correctAnswer: '2-3 days',
          explanation: 'Experts predict employees will spend "2-3 days per week in the office"',
          explanationVi: 'Chuyên gia dự đoán nhân viên sẽ làm việc "2-3 ngày mỗi tuần tại văn phòng"',
          order: 3
        }
      ],
      keyWords: [
        { word: 'hybrid', phonetic: '/ˈhaɪbrɪd/', partOfSpeech: 'adjective', meaning: 'kết hợp', example: 'Many companies now use a hybrid work model.' },
        { word: 'cohesion', phonetic: '/koʊˈhiːʒən/', partOfSpeech: 'noun', meaning: 'sự gắn kết', example: 'Team cohesion is important for productivity.' },
        { word: 'predominantly', phonetic: '/prɪˈdɒmɪnəntli/', partOfSpeech: 'adverb', meaning: 'chủ yếu, phần lớn', example: 'The workforce is predominantly female.' }
      ]
    },
    {
      title: 'Internal Memo: New Company Policy',
      titleVi: 'Thông báo nội bộ: Chính sách công ty mới',
      topic: 'memo',
      level: 'elementary',
      paragraphs: [
        {
          english: 'MEMORANDUM\nTO: All Employees\nFROM: Human Resources Department\nDATE: November 28\nRE: Updated Work-from-Home Policy Effective January 1',
          vietnamese: 'THÔNG BÁO NỘI BỘ\nKÍNH GỬI: Toàn thể nhân viên\nTỪ: Phòng Nhân sự\nNGÀY: 28 tháng 11\nVỀ VIỆC: Chính sách Làm việc tại nhà cập nhật có hiệu lực từ ngày 1 tháng 1'
        },
        {
          english: 'Effective January 1, employees may work from home up to two days per week, subject to manager approval. To be eligible, employees must have completed at least six months of employment, have no active performance improvement plans, and maintain a secure internet connection. Requests must be submitted through the HR portal at least one week in advance.',
          vietnamese: 'Từ ngày 1 tháng 1, nhân viên có thể làm việc tại nhà tối đa hai ngày mỗi tuần, theo sự phê duyệt của quản lý. Để đủ điều kiện, nhân viên phải hoàn thành ít nhất sáu tháng làm việc, không có kế hoạch cải thiện hiệu suất nào đang hoạt động và duy trì kết nối internet an toàn. Yêu cầu phải được gửi qua cổng HR ít nhất một tuần trước.'
        }
      ],
      questions: [
        {
          question: 'How many days per week can employees work from home?',
          questionVi: 'Nhân viên có thể làm việc tại nhà bao nhiêu ngày mỗi tuần?',
          options: ['One day', 'Two days', 'Three days', 'Five days'],
          correctAnswer: 'Two days',
          explanation: 'The memo states employees may work from home "up to two days per week"',
          explanationVi: 'Thông báo ghi nhân viên có thể làm việc tại nhà "tối đa hai ngày mỗi tuần"',
          order: 1
        },
        {
          question: 'How far in advance must requests be submitted?',
          questionVi: 'Yêu cầu phải được gửi trước bao lâu?',
          options: ['One day', 'Three days', 'One week', 'One month'],
          correctAnswer: 'One week',
          explanation: 'Requests must be submitted "at least one week in advance"',
          explanationVi: 'Yêu cầu phải được gửi "ít nhất một tuần trước"',
          order: 2
        }
      ]
    },
    {
      title: 'Job Advertisement: Marketing Manager',
      titleVi: 'Quảng cáo việc làm: Giám đốc Marketing',
      topic: 'advertisement',
      level: 'intermediate',
      paragraphs: [
        {
          english: 'MARKETING MANAGER — INNOVATECH SOLUTIONS\n\nInnovaTech Solutions, a leading technology company, is seeking an experienced Marketing Manager to lead our marketing team. The ideal candidate will have a minimum of 5 years of experience in digital marketing and a proven track record of successful campaigns.',
          vietnamese: 'GIÁM ĐỐC MARKETING — INNOVATECH SOLUTIONS\n\nInnovaTech Solutions, một công ty công nghệ hàng đầu, đang tìm kiếm Giám đốc Marketing có kinh nghiệm để lãnh đạo nhóm marketing của chúng tôi. Ứng viên lý tưởng sẽ có tối thiểu 5 năm kinh nghiệm trong marketing kỹ thuật số và hồ sơ thành tích của các chiến dịch thành công.'
        },
        {
          english: 'Responsibilities: Develop and implement marketing strategies, manage a team of 8 marketing specialists, oversee social media presence, and analyze marketing data to optimize ROI. Qualifications: Bachelor\'s degree in Marketing or related field, proficiency in Google Analytics, and excellent communication skills. Salary: $75,000-$95,000 annually plus performance bonuses. Apply by December 15th at careers.innovatech.com.',
          vietnamese: 'Trách nhiệm: Phát triển và thực hiện các chiến lược marketing, quản lý nhóm 8 chuyên gia marketing, giám sát sự hiện diện trên mạng xã hội và phân tích dữ liệu marketing để tối ưu hóa ROI. Yêu cầu: Bằng cử nhân Marketing hoặc lĩnh vực liên quan, thành thạo Google Analytics và kỹ năng giao tiếp xuất sắc. Mức lương: 75.000-95.000 đô/năm cộng thưởng hiệu suất. Nộp hồ sơ trước ngày 15 tháng 12 tại careers.innovatech.com.'
        }
      ],
      questions: [
        {
          question: 'What is the minimum experience required for this position?',
          questionVi: 'Kinh nghiệm tối thiểu được yêu cầu cho vị trí này là bao nhiêu?',
          options: ['3 years', '4 years', '5 years', '7 years'],
          correctAnswer: '5 years',
          explanation: 'The job ad states "minimum of 5 years of experience"',
          explanationVi: 'Quảng cáo việc làm nêu "tối thiểu 5 năm kinh nghiệm"',
          order: 1
        },
        {
          question: 'What is the application deadline?',
          questionVi: 'Hạn chót nộp hồ sơ là khi nào?',
          options: ['November 15th', 'December 1st', 'December 15th', 'January 1st'],
          correctAnswer: 'December 15th',
          explanation: 'The deadline is "December 15th" as stated in the advertisement',
          explanationVi: 'Hạn chót là "ngày 15 tháng 12" như được nêu trong quảng cáo',
          order: 2
        }
      ]
    },
    {
      title: 'Report: Annual Sales Performance',
      titleVi: 'Báo cáo: Hiệu suất Doanh số Hàng năm',
      topic: 'report',
      level: 'upper-intermediate',
      paragraphs: [
        {
          english: 'ANNUAL SALES PERFORMANCE REPORT — Q4 2024\n\nExecutive Summary: This report presents an analysis of sales performance across all product lines and regional markets for fiscal year 2024. Total revenue reached $42.3 million, representing a 23% increase over the previous year.',
          vietnamese: 'BÁO CÁO HIỆU SUẤT DOANH SỐ HÀNG NĂM — Q4 2024\n\nTóm tắt điều hành: Báo cáo này trình bày phân tích hiệu suất bán hàng trên tất cả các dòng sản phẩm và thị trường khu vực cho năm tài chính 2024. Tổng doanh thu đạt 42,3 triệu đô, tăng 23% so với năm trước.'
        },
        {
          english: 'Key findings: The North American market demonstrated the strongest growth at 31%, driven by the successful launch of the ProLine X series. The European market showed steady growth at 18%, while the Asia-Pacific region underperformed targets by 7%, primarily due to supply chain disruptions in Q2 and Q3.',
          vietnamese: 'Phát hiện chính: Thị trường Bắc Mỹ cho thấy tăng trưởng mạnh nhất ở mức 31%, được thúc đẩy bởi sự ra mắt thành công của dòng ProLine X series. Thị trường châu Âu tăng trưởng ổn định ở mức 18%, trong khi khu vực Châu Á - Thái Bình Dương không đạt mục tiêu 7%, chủ yếu do gián đoạn chuỗi cung ứng trong Q2 và Q3.'
        }
      ],
      questions: [
        {
          question: 'What was the total revenue for fiscal year 2024?',
          questionVi: 'Tổng doanh thu cho năm tài chính 2024 là bao nhiêu?',
          options: ['$32.3 million', '$42.3 million', '$52.3 million', '$62.3 million'],
          correctAnswer: '$42.3 million',
          explanation: 'The report states "Total revenue reached $42.3 million"',
          explanationVi: 'Báo cáo ghi "Tổng doanh thu đạt 42,3 triệu đô"',
          order: 1
        },
        {
          question: 'Which region showed the strongest growth?',
          questionVi: 'Khu vực nào cho thấy tăng trưởng mạnh nhất?',
          options: ['Europe', 'Asia-Pacific', 'North America', 'South America'],
          correctAnswer: 'North America',
          explanation: 'The report states "North American market demonstrated the strongest growth at 31%"',
          explanationVi: 'Báo cáo cho biết "Thị trường Bắc Mỹ cho thấy tăng trưởng mạnh nhất ở mức 31%"',
          order: 2
        }
      ],
      keyWords: [
        { word: 'underperform', phonetic: '/ˌʌndərpərˈfɔːrm/', partOfSpeech: 'verb', meaning: 'hoạt động kém hiệu quả hơn mong đợi', example: 'The stock underperformed the market this year.' },
        { word: 'disruption', phonetic: '/dɪsˈrʌpʃən/', partOfSpeech: 'noun', meaning: 'sự gián đoạn', example: 'Supply chain disruptions affected production.' }
      ]
    },
    {
      title: 'Notice: Employee Benefits Update',
      titleVi: 'Thông báo: Cập nhật phúc lợi nhân viên',
      topic: 'announcement',
      level: 'elementary',
      paragraphs: [
        {
          english: 'NOTICE TO ALL EMPLOYEES\n\nEffective January 1 of next year, the company will be updating its employee benefits package. The new package includes increased health insurance coverage (from 80% to 90%), dental and vision care added for all full-time employees, and an additional 5 days of paid vacation (from 15 to 20 days annually).',
          vietnamese: 'THÔNG BÁO CHO TOÀN THỂ NHÂN VIÊN\n\nCó hiệu lực từ ngày 1 tháng 1 năm sau, công ty sẽ cập nhật gói phúc lợi nhân viên. Gói mới bao gồm tăng bảo hiểm y tế (từ 80% lên 90%), thêm chăm sóc nha khoa và thị lực cho tất cả nhân viên toàn thời gian và thêm 5 ngày nghỉ có lương (từ 15 lên 20 ngày mỗi năm).'
        },
        {
          english: 'Additionally, a new Employee Assistance Program (EAP) will provide free counseling sessions for personal and professional challenges. All employees will receive a detailed benefits guide in the mail within two weeks. For questions, contact HR at benefits@company.com.',
          vietnamese: 'Ngoài ra, Chương trình Hỗ trợ Nhân viên (EAP) mới sẽ cung cấp các buổi tư vấn miễn phí cho các thách thức cá nhân và nghề nghiệp. Tất cả nhân viên sẽ nhận được hướng dẫn phúc lợi chi tiết qua thư trong vòng hai tuần. Để có thắc mắc, liên hệ HR tại benefits@company.com.'
        }
      ],
      questions: [
        {
          question: 'What will the new health insurance coverage percentage be?',
          questionVi: 'Tỷ lệ bảo hiểm y tế mới sẽ là bao nhiêu phần trăm?',
          options: ['70%', '80%', '90%', '100%'],
          correctAnswer: '90%',
          explanation: 'The notice states coverage increases "from 80% to 90%"',
          explanationVi: 'Thông báo cho biết bảo hiểm tăng "từ 80% lên 90%"',
          order: 1
        },
        {
          question: 'How many total vacation days will employees receive under the new plan?',
          questionVi: 'Nhân viên sẽ nhận được tổng cộng bao nhiêu ngày nghỉ theo kế hoạch mới?',
          options: ['10 days', '15 days', '20 days', '25 days'],
          correctAnswer: '20 days',
          explanation: 'The notice states vacation increases "from 15 to 20 days annually"',
          explanationVi: 'Thông báo cho biết nghỉ phép tăng "từ 15 lên 20 ngày mỗi năm"',
          order: 2
        }
      ]
    },
    {
      title: 'Article: Sustainable Business Practices',
      titleVi: 'Bài báo: Thực hành kinh doanh bền vững',
      topic: 'article',
      level: 'upper-intermediate',
      paragraphs: [
        {
          english: 'The concept of corporate sustainability has evolved significantly over the past decade. What was once considered a marketing strategy has now become a fundamental component of business operations. Research indicates that companies with strong Environmental, Social, and Governance (ESG) practices consistently outperform their peers in long-term financial returns.',
          vietnamese: 'Khái niệm về tính bền vững của doanh nghiệp đã phát triển đáng kể trong thập kỷ qua. Những gì từng được coi là chiến lược marketing giờ đây đã trở thành một thành phần cơ bản của hoạt động kinh doanh. Nghiên cứu cho thấy các công ty có thực hành Môi trường, Xã hội và Quản trị (ESG) mạnh mẽ luôn vượt trội hơn các đối thủ trong lợi nhuận tài chính dài hạn.'
        },
        {
          english: 'Companies like Patagonia and Unilever have demonstrated that profitability and sustainability are not mutually exclusive. By investing in renewable energy, reducing waste, and supporting fair labor practices, these companies have simultaneously reduced costs, enhanced brand reputation, and attracted top talent who seek purpose-driven employers.',
          vietnamese: 'Các công ty như Patagonia và Unilever đã chứng minh rằng lợi nhuận và tính bền vững không loại trừ lẫn nhau. Bằng cách đầu tư vào năng lượng tái tạo, giảm thiểu chất thải và hỗ trợ các hoạt động lao động công bằng, các công ty này đã đồng thời giảm chi phí, nâng cao danh tiếng thương hiệu và thu hút nhân tài hàng đầu tìm kiếm nhà tuyển dụng định hướng mục đích.'
        }
      ],
      questions: [
        {
          question: 'According to the article, what do companies with strong ESG practices consistently do?',
          questionVi: 'Theo bài báo, các công ty có thực hành ESG mạnh mẽ luôn làm gì?',
          options: ['Hire more employees', 'Outperform peers in long-term financial returns', 'Focus only on marketing', 'Avoid international markets'],
          correctAnswer: 'Outperform peers in long-term financial returns',
          explanation: 'The article states ESG companies "consistently outperform their peers in long-term financial returns"',
          explanationVi: 'Bài báo cho biết các công ty ESG "luôn vượt trội hơn các đối thủ trong lợi nhuận tài chính dài hạn"',
          order: 1
        }
      ],
      keyWords: [
        { word: 'sustainable', phonetic: '/səˈsteɪnəbl/', partOfSpeech: 'adjective', meaning: 'bền vững', example: 'Sustainable development is crucial for the future.' },
        { word: 'governance', phonetic: '/ˈɡʌvərnəns/', partOfSpeech: 'noun', meaning: 'quản trị', example: 'Good corporate governance builds investor trust.' }
      ]
    },
    {
      title: 'Business Schedule: Conference Program',
      titleVi: 'Lịch trình: Chương trình hội nghị',
      topic: 'schedule',
      level: 'beginner',
      paragraphs: [
        {
          english: 'ASIA-PACIFIC BUSINESS SUMMIT 2024\nVenue: Grand Pacific Hotel, Singapore\nDate: December 10-11, 2024\n\nDAY 1 SCHEDULE:\n8:00 AM - Registration and Welcome Coffee\n9:00 AM - Opening Ceremony (Keynote: Future of Business)\n10:30 AM - Coffee Break\n11:00 AM - Panel Discussion: Innovation in Tech\n12:30 PM - Networking Lunch\n2:00 PM - Workshop Sessions (A, B, C)\n5:00 PM - Evening Reception',
          vietnamese: 'HỘI NGHỊ THƯỢNG ĐỈNH KINH DOANH CHÂU Á - THÁI BÌNH DƯƠNG 2024\nĐịa điểm: Grand Pacific Hotel, Singapore\nNgày: 10-11 tháng 12 năm 2024\n\nLỊCH NGÀY 1:\n8:00 SA - Đăng ký và Cà phê chào mừng\n9:00 SA - Lễ khai mạc (Diễn giả chính: Tương lai Kinh doanh)\n10:30 SA - Giải lao cà phê\n11:00 SA - Thảo luận chuyên gia: Đổi mới trong Công nghệ\n12:30 CH - Trưa kết nối\n2:00 CH - Phiên Hội thảo (A, B, C)\n5:00 CH - Tiệc chiều'
        }
      ],
      questions: [
        {
          question: 'What time does the Opening Ceremony begin?',
          questionVi: 'Lễ khai mạc bắt đầu lúc mấy giờ?',
          options: ['8:00 AM', '9:00 AM', '10:30 AM', '11:00 AM'],
          correctAnswer: '9:00 AM',
          explanation: 'The schedule shows the Opening Ceremony starts at 9:00 AM',
          explanationVi: 'Lịch trình cho thấy Lễ khai mạc bắt đầu lúc 9:00 SA',
          order: 1
        },
        {
          question: 'Where is the conference taking place?',
          questionVi: 'Hội nghị diễn ra ở đâu?',
          options: ['Tokyo', 'Hong Kong', 'Singapore', 'Bangkok'],
          correctAnswer: 'Singapore',
          explanation: 'The schedule states the venue is "Grand Pacific Hotel, Singapore"',
          explanationVi: 'Lịch trình ghi địa điểm là "Grand Pacific Hotel, Singapore"',
          order: 2
        }
      ]
    }
  ]);
  console.log('✅ Seed readings xong (10 bài đọc)');
};

const seedWriting = async () => {
  await WritingPrompt.deleteMany({});

  await WritingPrompt.insertMany([
    {
      title: 'Viết lại câu với "Despite"',
      titleVi: 'Viết lại câu dùng "Despite"',
      type: 'sentence_rewrite',
      level: 'elementary',
      instruction: 'Rewrite the following sentence using "Despite" without changing the meaning.',
      instructionVi: 'Viết lại câu sau dùng "Despite" mà không thay đổi nghĩa.',
      originalSentence: 'Although the weather was bad, they decided to hold the outdoor event.',
      sampleAnswer: 'Despite the bad weather, they decided to hold the outdoor event.',
      sampleAnswerVi: 'Mặc dù thời tiết xấu, họ vẫn quyết định tổ chức sự kiện ngoài trời.',
      rubric: [
        { criterion: 'Dùng "Despite" đúng cú pháp', maxPoints: 3, description: 'Despite + N/V-ing' },
        { criterion: 'Giữ nguyên nghĩa câu gốc', maxPoints: 4, description: 'Không thay đổi ý nghĩa' },
        { criterion: 'Ngữ pháp đúng', maxPoints: 3, description: 'Câu đúng ngữ pháp hoàn toàn' }
      ],
      minWords: 10, maxWords: 30
    },
    {
      title: 'Viết email xin nghỉ phép',
      titleVi: 'Viết email xin nghỉ phép',
      type: 'email_reply',
      level: 'elementary',
      instruction: 'Write a formal email to your manager requesting one day off on Friday, December 20th. Include a reason and ensure your tasks will be covered.',
      instructionVi: 'Viết email trang trọng gửi quản lý xin nghỉ một ngày vào thứ Sáu, ngày 20 tháng 12. Nêu lý do và đảm bảo công việc của bạn sẽ được xử lý.',
      context: 'You are an employee at XYZ Company. Your manager is Mr. David Brown.',
      sampleAnswer: `Dear Mr. Brown,

I am writing to request a day off on Friday, December 20th, due to a family medical appointment that requires my presence.

I have ensured that all my current projects are on schedule, and I will brief my colleague, Sarah, on any pending tasks before I leave on Thursday. I am also available by phone if any urgent matters arise.

I apologize for any inconvenience this may cause and appreciate your understanding.

Sincerely,
[Your Name]`,
      rubric: [
        { criterion: 'Định dạng email đúng', maxPoints: 2, description: 'Có Subject, greeting, body, closing' },
        { criterion: 'Ngôn ngữ trang trọng', maxPoints: 3, description: 'Dùng từ và cấu trúc trang trọng' },
        { criterion: 'Nêu lý do và giải pháp', maxPoints: 3, description: 'Có lý do nghỉ và cách xử lý công việc' },
        { criterion: 'Ngữ pháp và từ vựng', maxPoints: 2, description: 'Ít lỗi ngữ pháp, từ vựng phù hợp' }
      ],
      minWords: 60, maxWords: 150
    },
    {
      title: 'Phản hồi email khiếu nại khách hàng',
      titleVi: 'Phản hồi email khiếu nại khách hàng',
      type: 'email_reply',
      level: 'intermediate',
      instruction: 'Read the customer complaint email below and write a professional reply. Address all concerns mentioned and offer an appropriate solution.',
      instructionVi: 'Đọc email khiếu nại của khách hàng bên dưới và viết phản hồi chuyên nghiệp. Giải quyết tất cả các vấn đề được đề cập và đề xuất giải pháp phù hợp.',
      context: `Customer Email:
Subject: Complaint - Order #12345

Dear Customer Service,

I am very disappointed with my recent order. The laptop I ordered arrived damaged (screen has a crack), and it was 5 days later than the promised delivery date. I need this resolved immediately as I need it for work.

Regards,
James Wilson`,
      sampleAnswer: `Dear Mr. Wilson,

Thank you for bringing this matter to our attention. We sincerely apologize for the damaged laptop and the delayed delivery—this is certainly not the standard of service we strive to provide.

We will immediately arrange a replacement laptop to be shipped to you via express delivery at no additional cost. A prepaid return label will be emailed to you within 24 hours for the damaged unit.

As compensation for the inconvenience, we are also crediting $50 to your account for use on future purchases.

Please allow 2-3 business days for the replacement to arrive. If you have any further questions, please do not hesitate to contact us at support@company.com or call 1-800-SUPPORT.

We truly value your business and look forward to making this right.

Sincerely,
Customer Service Team
[Company Name]`,
      rubric: [
        { criterion: 'Lời xin lỗi chân thành', maxPoints: 2, description: 'Thừa nhận vấn đề và xin lỗi' },
        { criterion: 'Giải quyết từng vấn đề', maxPoints: 3, description: 'Hàng bị vỡ + giao hàng trễ' },
        { criterion: 'Đề xuất giải pháp cụ thể', maxPoints: 3, description: 'Giải pháp rõ ràng và khả thi' },
        { criterion: 'Ngôn ngữ chuyên nghiệp', maxPoints: 2, description: 'Trang trọng, lịch sự, chuyên nghiệp' }
      ],
      minWords: 100, maxWords: 250
    },
    {
      title: 'Viết đoạn văn: Lợi ích của việc học tiếng Anh',
      titleVi: 'Viết đoạn văn: Lợi ích của việc học tiếng Anh',
      type: 'short_paragraph',
      level: 'intermediate',
      instruction: 'Write a paragraph (100-150 words) about the benefits of learning English in the modern workplace. Use specific examples to support your ideas.',
      instructionVi: 'Viết một đoạn văn (100-150 từ) về lợi ích của việc học tiếng Anh trong môi trường làm việc hiện đại. Dùng ví dụ cụ thể để hỗ trợ ý kiến của bạn.',
      sampleAnswer: `In today's globalized economy, English proficiency has become an indispensable skill in the modern workplace. First and foremost, English opens doors to international career opportunities; many multinational corporations require employees to communicate effectively in English with global clients and partners. For example, a marketing professional with strong English skills can present strategies to overseas stakeholders and lead international campaigns. Furthermore, most cutting-edge research, industry publications, and online learning resources are available in English, allowing professionals to stay current with the latest trends. Finally, English fluency often translates to higher earning potential, as bilingual employees are frequently offered premium positions and better compensation packages. In conclusion, investing in English learning is not merely an academic exercise but a strategic career decision that yields both professional and financial rewards.`,
      rubric: [
        { criterion: 'Ý tưởng rõ ràng và có hỗ trợ', maxPoints: 3, description: 'Có luận điểm và ví dụ cụ thể' },
        { criterion: 'Bố cục đoạn văn', maxPoints: 2, description: 'Topic sentence - body - conclusion' },
        { criterion: 'Ngữ pháp', maxPoints: 2, description: 'Ít lỗi, cấu trúc đa dạng' },
        { criterion: 'Từ vựng học thuật', maxPoints: 2, description: 'Dùng từ nối và từ vựng phù hợp' },
        { criterion: 'Độ dài phù hợp', maxPoints: 1, description: '100-150 từ' }
      ],
      minWords: 100, maxWords: 150
    },
    {
      title: 'Viết lại câu với câu bị động',
      titleVi: 'Viết lại câu với câu bị động',
      type: 'sentence_rewrite',
      level: 'beginner',
      instruction: 'Rewrite the following active sentences in passive voice.',
      instructionVi: 'Viết lại các câu chủ động sau sang thể bị động.',
      originalSentence: 'The manager approved the budget proposal yesterday.',
      sampleAnswer: 'The budget proposal was approved by the manager yesterday.',
      sampleAnswerVi: 'Đề xuất ngân sách đã được quản lý phê duyệt vào hôm qua.',
      rubric: [
        { criterion: 'Dùng đúng cấu trúc bị động', maxPoints: 4, description: 'be + past participle' },
        { criterion: 'Thì đúng', maxPoints: 3, description: 'Simple Past Passive' },
        { criterion: 'Giữ nguyên nghĩa', maxPoints: 3, description: 'Không đổi ý nghĩa câu' }
      ],
      minWords: 8, maxWords: 25
    }
  ]);
  console.log('✅ Seed writings xong');
};

const seedVocab = async () => {
  await VocabTopic.deleteMany({});
  await VocabWord.deleteMany({});

  // Tạo chủ đề
  const topics = await VocabTopic.insertMany([
    { name: 'Business & Finance', nameVi: 'Kinh doanh & Tài chính', level: 'intermediate', icon: '💼', wordCount: 20 },
    { name: 'Office & Workplace', nameVi: 'Văn phòng & Nơi làm việc', level: 'beginner', icon: '🏢', wordCount: 20 },
    { name: 'Marketing & Sales', nameVi: 'Marketing & Bán hàng', level: 'intermediate', icon: '📊', wordCount: 20 },
    { name: 'HR & Recruitment', nameVi: 'Nhân sự & Tuyển dụng', level: 'elementary', icon: '👥', wordCount: 20 },
    { name: 'Technology', nameVi: 'Công nghệ', level: 'upper-intermediate', icon: '💻', wordCount: 20 }
  ]);

  const [bizTopic, officeTopic, mktTopic, hrTopic, techTopic] = topics;

  await VocabWord.insertMany([
    // Business & Finance (20 từ)
    { word: 'revenue', phonetic: '/ˈrevənjuː/', partOfSpeech: 'noun', meaning: 'doanh thu', definition: 'The income generated from business activities', examples: [{ english: 'The company\'s revenue increased by 15% last year.', vietnamese: 'Doanh thu của công ty tăng 15% năm ngoái.' }], topic: bizTopic._id, level: 'intermediate', tags: ['finance', 'business'] },
    { word: 'budget', phonetic: '/ˈbʌdʒɪt/', partOfSpeech: 'noun', meaning: 'ngân sách', definition: 'An estimate of costs, revenues, and resources', examples: [{ english: 'We need to stay within our marketing budget.', vietnamese: 'Chúng ta cần trong phạm vi ngân sách marketing.' }], topic: bizTopic._id, level: 'beginner', tags: ['finance'] },
    { word: 'profit', phonetic: '/ˈprɒfɪt/', partOfSpeech: 'noun', meaning: 'lợi nhuận', definition: 'Financial gain after costs', examples: [{ english: 'The store made a profit of $10,000 this month.', vietnamese: 'Cửa hàng thu về lợi nhuận 10.000 đô tháng này.' }], topic: bizTopic._id, level: 'beginner', tags: ['finance'] },
    { word: 'investment', phonetic: '/ɪnˈvestmənt/', partOfSpeech: 'noun', meaning: 'đầu tư', definition: 'Money put into something to generate a return', examples: [{ english: 'The investment in new technology paid off quickly.', vietnamese: 'Việc đầu tư vào công nghệ mới đã nhanh chóng có kết quả.' }], topic: bizTopic._id, level: 'intermediate', tags: ['finance'] },
    { word: 'dividend', phonetic: '/ˈdɪvɪdend/', partOfSpeech: 'noun', meaning: 'cổ tức', definition: 'A payment made to shareholders from company profits', examples: [{ english: 'Shareholders received a dividend of $2 per share.', vietnamese: 'Cổ đông nhận được cổ tức 2 đô mỗi cổ phiếu.' }], topic: bizTopic._id, level: 'upper-intermediate', tags: ['finance', 'stock'] },
    { word: 'fiscal', phonetic: '/ˈfɪskəl/', partOfSpeech: 'adjective', meaning: 'thuộc về tài chính/tài khóa', definition: 'Relating to government or public revenue', examples: [{ english: 'The fiscal year ends in December.', vietnamese: 'Năm tài khóa kết thúc vào tháng 12.' }], topic: bizTopic._id, level: 'intermediate', tags: ['finance'] },
    { word: 'liability', phonetic: '/ˌlaɪəˈbɪlɪti/', partOfSpeech: 'noun', meaning: 'khoản nợ, trách nhiệm pháp lý', definition: 'Money owed by a company', examples: [{ english: 'The company has significant liabilities on its balance sheet.', vietnamese: 'Công ty có các khoản nợ đáng kể trên bảng cân đối kế toán.' }], topic: bizTopic._id, level: 'upper-intermediate', tags: ['finance', 'accounting'] },
    { word: 'asset', phonetic: '/ˈæset/', partOfSpeech: 'noun', meaning: 'tài sản', definition: 'Resources owned by a business', examples: [{ english: 'Real estate is a valuable asset for the company.', vietnamese: 'Bất động sản là một tài sản quý giá của công ty.' }], topic: bizTopic._id, level: 'intermediate', tags: ['finance'] },
    { word: 'quarterly', phonetic: '/ˈkwɔːrtərli/', partOfSpeech: 'adjective', meaning: 'hàng quý', definition: 'Happening four times a year', examples: [{ english: 'We review our budget quarterly.', vietnamese: 'Chúng tôi xem xét ngân sách theo quý.' }], topic: bizTopic._id, level: 'intermediate', tags: ['finance', 'business'] },
    { word: 'merger', phonetic: '/ˈmɜːrdʒər/', partOfSpeech: 'noun', meaning: 'sự sáp nhập', definition: 'Combining of two companies into one', examples: [{ english: 'The merger created the largest bank in the country.', vietnamese: 'Vụ sáp nhập tạo ra ngân hàng lớn nhất nước.' }], topic: bizTopic._id, level: 'upper-intermediate', tags: ['business'] },
    { word: 'acquisition', phonetic: '/ˌækwɪˈzɪʃən/', partOfSpeech: 'noun', meaning: 'sự mua lại', definition: 'Buying one company by another', examples: [{ english: 'The acquisition of the startup was completed last month.', vietnamese: 'Việc mua lại công ty khởi nghiệp đã hoàn tất tháng trước.' }], topic: bizTopic._id, level: 'advanced', tags: ['business'] },
    { word: 'stakeholder', phonetic: '/ˈsteɪkhoʊldər/', partOfSpeech: 'noun', meaning: 'các bên liên quan', definition: 'Person with interest in a business', examples: [{ english: 'We must consider all stakeholders before making this decision.', vietnamese: 'Chúng ta phải xem xét tất cả các bên liên quan trước khi đưa ra quyết định này.' }], topic: bizTopic._id, level: 'intermediate', tags: ['business'] },
    { word: 'overhead', phonetic: '/ˈoʊvərhed/', partOfSpeech: 'noun', meaning: 'chi phí chung/tổng phí', definition: 'Ongoing business expenses not related to products', examples: [{ english: 'We need to reduce our overhead costs.', vietnamese: 'Chúng ta cần giảm chi phí chung.' }], topic: bizTopic._id, level: 'intermediate', tags: ['finance'] },
    { word: 'depreciation', phonetic: '/dɪˌpriːʃiˈeɪʃən/', partOfSpeech: 'noun', meaning: 'khấu hao', definition: 'Reduction in value of an asset over time', examples: [{ english: 'The equipment has an annual depreciation of 10%.', vietnamese: 'Thiết bị có khấu hao hàng năm là 10%.' }], topic: bizTopic._id, level: 'advanced', tags: ['accounting'] },
    { word: 'auditor', phonetic: '/ˈɔːdɪtər/', partOfSpeech: 'noun', meaning: 'kiểm toán viên', definition: 'Person who officially inspects accounts', examples: [{ english: 'The auditor found several discrepancies in the accounts.', vietnamese: 'Kiểm toán viên phát hiện một số sai lệch trong tài khoản.' }], topic: bizTopic._id, level: 'upper-intermediate', tags: ['accounting'] },
    { word: 'subsidy', phonetic: '/ˈsʌbsɪdi/', partOfSpeech: 'noun', meaning: 'trợ cấp', definition: 'Money given by government to support business', examples: [{ english: 'The government provides subsidies to farmers.', vietnamese: 'Chính phủ cung cấp trợ cấp cho nông dân.' }], topic: bizTopic._id, level: 'intermediate', tags: ['finance', 'government'] },
    { word: 'tariff', phonetic: '/ˈtærɪf/', partOfSpeech: 'noun', meaning: 'thuế quan', definition: 'Tax on imported goods', examples: [{ english: 'New tariffs affected the cost of imported goods.', vietnamese: 'Thuế quan mới ảnh hưởng đến chi phí hàng nhập khẩu.' }], topic: bizTopic._id, level: 'intermediate', tags: ['trade'] },
    { word: 'inflation', phonetic: '/ɪnˈfleɪʃən/', partOfSpeech: 'noun', meaning: 'lạm phát', definition: 'General increase in prices over time', examples: [{ english: 'Inflation has reduced consumer purchasing power.', vietnamese: 'Lạm phát đã làm giảm sức mua của người tiêu dùng.' }], topic: bizTopic._id, level: 'intermediate', tags: ['economics'] },
    { word: 'recession', phonetic: '/rɪˈseʃən/', partOfSpeech: 'noun', meaning: 'suy thoái kinh tế', definition: 'Period of economic decline', examples: [{ english: 'Many businesses closed during the recession.', vietnamese: 'Nhiều doanh nghiệp đóng cửa trong thời kỳ suy thoái.' }], topic: bizTopic._id, level: 'intermediate', tags: ['economics'] },
    { word: 'entrepreneur', phonetic: '/ˌɒntrəprəˈnɜːr/', partOfSpeech: 'noun', meaning: 'doanh nhân, nhà kinh doanh', definition: 'Person who starts and runs a business', examples: [{ english: 'She is a successful entrepreneur with three businesses.', vietnamese: 'Cô ấy là một doanh nhân thành công với ba doanh nghiệp.' }], topic: bizTopic._id, level: 'intermediate', tags: ['business'] },

    // Office & Workplace (20 từ)
    { word: 'agenda', phonetic: '/əˈdʒendə/', partOfSpeech: 'noun', meaning: 'chương trình nghị sự', definition: 'List of items to be discussed at a meeting', examples: [{ english: 'Please review the agenda before the meeting.', vietnamese: 'Vui lòng xem xét chương trình nghị sự trước cuộc họp.' }], topic: officeTopic._id, level: 'beginner', tags: ['meeting', 'office'] },
    { word: 'deadline', phonetic: '/ˈdedlaɪn/', partOfSpeech: 'noun', meaning: 'hạn chót', definition: 'Latest time by which something must be completed', examples: [{ english: 'The deadline for the project is Friday.', vietnamese: 'Hạn chót cho dự án là thứ Sáu.' }], topic: officeTopic._id, level: 'beginner', tags: ['office', 'work'] },
    { word: 'memo', phonetic: '/ˈmemoʊ/', partOfSpeech: 'noun', meaning: 'bản ghi nhớ, thông báo nội bộ', definition: 'Internal written message in an organization', examples: [{ english: 'The manager sent a memo about the new policy.', vietnamese: 'Giám đốc gửi thông báo về chính sách mới.' }], topic: officeTopic._id, level: 'beginner', tags: ['office', 'communication'] },
    { word: 'postpone', phonetic: '/poʊstˈpoʊn/', partOfSpeech: 'verb', meaning: 'hoãn lại', definition: 'To arrange for something to happen later than planned', examples: [{ english: 'The meeting was postponed until next week.', vietnamese: 'Cuộc họp đã được hoãn đến tuần sau.' }], topic: officeTopic._id, level: 'beginner', tags: ['office', 'schedule'] },
    { word: 'submit', phonetic: '/səbˈmɪt/', partOfSpeech: 'verb', meaning: 'nộp, gửi', definition: 'To present for approval or consideration', examples: [{ english: 'Please submit your report by 5 PM today.', vietnamese: 'Vui lòng nộp báo cáo trước 5 giờ chiều hôm nay.' }], topic: officeTopic._id, level: 'beginner', tags: ['office', 'work'] },
    { word: 'collaborate', phonetic: '/kəˈlæbəreɪt/', partOfSpeech: 'verb', meaning: 'cộng tác, hợp tác', definition: 'To work jointly with others', examples: [{ english: 'The two departments collaborated on the project.', vietnamese: 'Hai phòng ban đã cộng tác trong dự án.' }], topic: officeTopic._id, level: 'intermediate', tags: ['teamwork'] },
    { word: 'efficiency', phonetic: '/ɪˈfɪʃənsi/', partOfSpeech: 'noun', meaning: 'hiệu quả, hiệu suất', definition: 'Ability to accomplish something with minimum waste', examples: [{ english: 'We need to improve the efficiency of our processes.', vietnamese: 'Chúng ta cần cải thiện hiệu quả của quy trình.' }], topic: officeTopic._id, level: 'intermediate', tags: ['productivity'] },
    { word: 'correspondence', phonetic: '/ˌkɒrɪˈspɒndəns/', partOfSpeech: 'noun', meaning: 'thư từ, sự giao dịch qua thư', definition: 'Written communication especially in business', examples: [{ english: 'Please keep all correspondence for our records.', vietnamese: 'Vui lòng lưu giữ tất cả thư từ cho hồ sơ của chúng ta.' }], topic: officeTopic._id, level: 'intermediate', tags: ['communication'] },
    { word: 'delegate', phonetic: '/ˈdelɪɡeɪt/', partOfSpeech: 'verb', meaning: 'ủy thác, giao việc', definition: 'To assign responsibility to another person', examples: [{ english: 'Good managers know how to delegate tasks effectively.', vietnamese: 'Những quản lý giỏi biết cách ủy thác nhiệm vụ hiệu quả.' }], topic: officeTopic._id, level: 'intermediate', tags: ['management'] },
    { word: 'inventory', phonetic: '/ˈɪnvəntɔːri/', partOfSpeech: 'noun', meaning: 'hàng tồn kho, danh sách', definition: 'Complete list of items; stock of goods', examples: [{ english: 'We need to do a full inventory check this month.', vietnamese: 'Chúng ta cần kiểm kê hàng tồn kho đầy đủ tháng này.' }], topic: officeTopic._id, level: 'intermediate', tags: ['business', 'logistics'] },
    { word: 'invoice', phonetic: '/ˈɪnvɔɪs/', partOfSpeech: 'noun', meaning: 'hóa đơn', definition: 'Bill sent to a customer for goods or services', examples: [{ english: 'Please send us an invoice for the services rendered.', vietnamese: 'Vui lòng gửi cho chúng tôi hóa đơn cho các dịch vụ đã cung cấp.' }], topic: officeTopic._id, level: 'beginner', tags: ['finance', 'business'] },
    { word: 'proposal', phonetic: '/prəˈpoʊzəl/', partOfSpeech: 'noun', meaning: 'đề xuất, bản đề nghị', definition: 'A plan or suggestion put forward for consideration', examples: [{ english: 'The team submitted a proposal for the new project.', vietnamese: 'Nhóm đã nộp đề xuất cho dự án mới.' }], topic: officeTopic._id, level: 'intermediate', tags: ['business'] },
    { word: 'facilitate', phonetic: '/fəˈsɪlɪteɪt/', partOfSpeech: 'verb', meaning: 'tạo điều kiện thuận lợi', definition: 'To make an action easier', examples: [{ english: 'The new software facilitates data sharing across departments.', vietnamese: 'Phần mềm mới tạo điều kiện chia sẻ dữ liệu giữa các phòng ban.' }], topic: officeTopic._id, level: 'upper-intermediate', tags: ['work'] },
    { word: 'proofread', phonetic: '/ˈpruːfriːd/', partOfSpeech: 'verb', meaning: 'đọc soát, kiểm tra lỗi', definition: 'To read and mark corrections in a text', examples: [{ english: 'Always proofread your emails before sending.', vietnamese: 'Luôn đọc soát email trước khi gửi.' }], topic: officeTopic._id, level: 'beginner', tags: ['writing', 'communication'] },
    { word: 'reimburse', phonetic: '/ˌriːɪmˈbɜːrs/', partOfSpeech: 'verb', meaning: 'hoàn trả, bồi hoàn', definition: 'To repay money spent or lost', examples: [{ english: 'The company will reimburse travel expenses.', vietnamese: 'Công ty sẽ hoàn trả chi phí đi lại.' }], topic: officeTopic._id, level: 'intermediate', tags: ['finance', 'hr'] },
    { word: 'tentative', phonetic: '/ˈtentətɪv/', partOfSpeech: 'adjective', meaning: 'tạm thời, chưa chắc chắn', definition: 'Not certain or fixed; provisional', examples: [{ english: 'We have a tentative meeting scheduled for Monday.', vietnamese: 'Chúng ta có cuộc họp tạm thời dự kiến vào thứ Hai.' }], topic: officeTopic._id, level: 'intermediate', tags: ['scheduling'] },
    { word: 'mandatory', phonetic: '/ˈmændətɔːri/', partOfSpeech: 'adjective', meaning: 'bắt buộc', definition: 'Required by law or rules; compulsory', examples: [{ english: 'Attendance at the safety training is mandatory.', vietnamese: 'Tham dự khóa đào tạo an toàn là bắt buộc.' }], topic: officeTopic._id, level: 'intermediate', tags: ['rules'] },
    { word: 'vicinity', phonetic: '/vɪˈsɪnɪti/', partOfSpeech: 'noun', meaning: 'vùng lân cận, khu vực gần đó', definition: 'Area near a particular place', examples: [{ english: 'There are several restaurants in the vicinity of the office.', vietnamese: 'Có vài nhà hàng trong khu vực gần văn phòng.' }], topic: officeTopic._id, level: 'intermediate', tags: ['location'] },
    { word: 'adjacent', phonetic: '/əˈdʒeɪsənt/', partOfSpeech: 'adjective', meaning: 'liền kề, gần đó', definition: 'Next to or close to something', examples: [{ english: 'The parking lot is adjacent to the main building.', vietnamese: 'Bãi đậu xe nằm liền kề với tòa nhà chính.' }], topic: officeTopic._id, level: 'intermediate', tags: ['location'] },
    { word: 'amendment', phonetic: '/əˈmendmənt/', partOfSpeech: 'noun', meaning: 'sự sửa đổi, bổ sung', definition: 'A change or addition to a document', examples: [{ english: 'The contract amendment was signed by both parties.', vietnamese: 'Sửa đổi hợp đồng đã được cả hai bên ký.' }], topic: officeTopic._id, level: 'upper-intermediate', tags: ['legal', 'document'] },

    // Marketing & Sales (20 từ)
    { word: 'campaign', phonetic: '/kæmˈpeɪn/', partOfSpeech: 'noun', meaning: 'chiến dịch', definition: 'A planned series of activities to achieve a goal', examples: [{ english: 'The marketing campaign increased sales by 30%.', vietnamese: 'Chiến dịch marketing tăng doanh số 30%.' }], topic: mktTopic._id, level: 'beginner', tags: ['marketing'] },
    { word: 'brand', phonetic: '/brænd/', partOfSpeech: 'noun', meaning: 'thương hiệu', definition: 'A name, term, or symbol identifying a product', examples: [{ english: 'Nike is one of the most recognizable brands in the world.', vietnamese: 'Nike là một trong những thương hiệu dễ nhận biết nhất thế giới.' }], topic: mktTopic._id, level: 'beginner', tags: ['marketing', 'branding'] },
    { word: 'demographic', phonetic: '/ˌdeməˈɡræfɪk/', partOfSpeech: 'noun', meaning: 'nhân khẩu học', definition: 'Statistical data relating to the population', examples: [{ english: 'Our target demographic is women aged 25-40.', vietnamese: 'Nhân khẩu học mục tiêu của chúng tôi là phụ nữ 25-40 tuổi.' }], topic: mktTopic._id, level: 'intermediate', tags: ['marketing', 'research'] },
    { word: 'endorse', phonetic: '/ɪnˈdɔːrs/', partOfSpeech: 'verb', meaning: 'bảo chứng, chứng thực', definition: 'To publicly support or approve', examples: [{ english: 'The celebrity endorsed the new product line.', vietnamese: 'Người nổi tiếng bảo chứng dòng sản phẩm mới.' }], topic: mktTopic._id, level: 'intermediate', tags: ['marketing', 'advertising'] },
    { word: 'niche', phonetic: '/niːʃ/', partOfSpeech: 'noun', meaning: 'thị trường ngách', definition: 'A specific market segment', examples: [{ english: 'They found a profitable niche in luxury pet products.', vietnamese: 'Họ tìm thấy một ngách thị trường có lợi nhuận trong sản phẩm thú cưng cao cấp.' }], topic: mktTopic._id, level: 'intermediate', tags: ['marketing', 'strategy'] },
    { word: 'testimonial', phonetic: '/ˌtestɪˈmoʊniəl/', partOfSpeech: 'noun', meaning: 'lời chứng thực, nhận xét khách hàng', definition: 'A statement supporting a product', examples: [{ english: 'Customer testimonials help build trust in a brand.', vietnamese: 'Lời chứng thực của khách hàng giúp xây dựng lòng tin vào thương hiệu.' }], topic: mktTopic._id, level: 'intermediate', tags: ['marketing'] },
    { word: 'conversion', phonetic: '/kənˈvɜːrʒən/', partOfSpeech: 'noun', meaning: 'tỷ lệ chuyển đổi', definition: 'Turning prospects into actual customers', examples: [{ english: 'Our website conversion rate improved to 5%.', vietnamese: 'Tỷ lệ chuyển đổi trên website của chúng tôi cải thiện lên 5%.' }], topic: mktTopic._id, level: 'intermediate', tags: ['digital marketing'] },
    { word: 'promotion', phonetic: '/prəˈmoʊʃən/', partOfSpeech: 'noun', meaning: 'khuyến mãi; thăng chức', definition: 'Activity to increase sales or awareness', examples: [{ english: 'The holiday promotion boosted sales significantly.', vietnamese: 'Khuyến mãi mùa lễ đã thúc đẩy doanh số đáng kể.' }], topic: mktTopic._id, level: 'beginner', tags: ['marketing', 'sales'] },
    { word: 'segment', phonetic: '/ˈseɡmənt/', partOfSpeech: 'noun', meaning: 'phân khúc', definition: 'A section of the market', examples: [{ english: 'We are targeting the premium market segment.', vietnamese: 'Chúng tôi đang nhắm đến phân khúc thị trường cao cấp.' }], topic: mktTopic._id, level: 'intermediate', tags: ['marketing'] },
    { word: 'pitch', phonetic: '/pɪtʃ/', partOfSpeech: 'noun', meaning: 'bài thuyết trình bán hàng', definition: 'A sales presentation to potential clients', examples: [{ english: 'The sales team gave an impressive pitch to the client.', vietnamese: 'Nhóm bán hàng đã có bài thuyết trình ấn tượng với khách hàng.' }], topic: mktTopic._id, level: 'intermediate', tags: ['sales'] },
    { word: 'lead', phonetic: '/liːd/', partOfSpeech: 'noun', meaning: 'khách hàng tiềm năng', definition: 'A potential customer', examples: [{ english: 'The campaign generated 500 new leads this month.', vietnamese: 'Chiến dịch tạo ra 500 khách hàng tiềm năng mới trong tháng này.' }], topic: mktTopic._id, level: 'intermediate', tags: ['sales', 'marketing'] },
    { word: 'retention', phonetic: '/rɪˈtenʃən/', partOfSpeech: 'noun', meaning: 'giữ chân khách hàng', definition: 'Keeping customers over time', examples: [{ english: 'Customer retention is more cost-effective than acquisition.', vietnamese: 'Giữ chân khách hàng có hiệu quả chi phí hơn thu hút khách mới.' }], topic: mktTopic._id, level: 'intermediate', tags: ['marketing', 'crm'] },
    { word: 'viral', phonetic: '/ˈvaɪrəl/', partOfSpeech: 'adjective', meaning: 'lan truyền nhanh (như virus)', definition: 'Rapidly spread through social media', examples: [{ english: 'The video went viral with 10 million views.', vietnamese: 'Video lan truyền với 10 triệu lượt xem.' }], topic: mktTopic._id, level: 'intermediate', tags: ['digital marketing', 'social media'] },
    { word: 'leverage', phonetic: '/ˈlevərɪdʒ/', partOfSpeech: 'verb', meaning: 'tận dụng, khai thác', definition: 'To use something to its maximum advantage', examples: [{ english: 'We need to leverage our existing customer base.', vietnamese: 'Chúng ta cần tận dụng cơ sở khách hàng hiện có.' }], topic: mktTopic._id, level: 'upper-intermediate', tags: ['business', 'strategy'] },
    { word: 'benchmark', phonetic: '/ˈbentʃmɑːrk/', partOfSpeech: 'noun', meaning: 'chuẩn mực, điểm chuẩn', definition: 'A standard against which performance is measured', examples: [{ english: 'Set a benchmark to measure the success of your campaign.', vietnamese: 'Đặt điểm chuẩn để đo lường thành công của chiến dịch.' }], topic: mktTopic._id, level: 'intermediate', tags: ['business', 'performance'] },
    { word: 'outreach', phonetic: '/ˈaʊtriːtʃ/', partOfSpeech: 'noun', meaning: 'tiếp cận, vươn tới', definition: 'Effort to connect with potential customers', examples: [{ english: 'Our outreach program helped connect with 1,000 new users.', vietnamese: 'Chương trình tiếp cận của chúng tôi đã kết nối với 1.000 người dùng mới.' }], topic: mktTopic._id, level: 'intermediate', tags: ['marketing'] },
    { word: 'incentive', phonetic: '/ɪnˈsentɪv/', partOfSpeech: 'noun', meaning: 'khuyến khích, động lực', definition: 'Something that motivates action', examples: [{ english: 'The sales incentive program motivated the team.', vietnamese: 'Chương trình khuyến khích bán hàng đã tạo động lực cho nhóm.' }], topic: mktTopic._id, level: 'intermediate', tags: ['sales', 'hr'] },
    { word: 'affiliate', phonetic: '/əˈfɪliɪt/', partOfSpeech: 'noun', meaning: 'chi nhánh, đối tác liên kết', definition: 'A company associated with another', examples: [{ english: 'We work with 50 affiliate partners worldwide.', vietnamese: 'Chúng tôi hợp tác với 50 đối tác liên kết trên toàn thế giới.' }], topic: mktTopic._id, level: 'intermediate', tags: ['business', 'marketing'] },
    { word: 'scalable', phonetic: '/ˈskeɪləbəl/', partOfSpeech: 'adjective', meaning: 'có khả năng mở rộng', definition: 'Able to be changed in size or scale', examples: [{ english: 'We need a scalable solution for our growing business.', vietnamese: 'Chúng ta cần một giải pháp có khả năng mở rộng cho doanh nghiệp đang phát triển.' }], topic: mktTopic._id, level: 'upper-intermediate', tags: ['business', 'technology'] },
    { word: 'traction', phonetic: '/ˈtrækʃən/', partOfSpeech: 'noun', meaning: 'sức kéo, đà phát triển', definition: 'Progress or momentum in business', examples: [{ english: 'The startup gained traction with 10,000 users in the first month.', vietnamese: 'Công ty khởi nghiệp đạt được đà phát triển với 10.000 người dùng trong tháng đầu.' }], topic: mktTopic._id, level: 'upper-intermediate', tags: ['business', 'startup'] },

    // HR & Recruitment (20 từ)
    { word: 'recruit', phonetic: '/rɪˈkruːt/', partOfSpeech: 'verb', meaning: 'tuyển dụng', definition: 'To find new people to join an organization', examples: [{ english: 'We are actively recruiting for three positions.', vietnamese: 'Chúng tôi đang tích cực tuyển dụng cho ba vị trí.' }], topic: hrTopic._id, level: 'beginner', tags: ['hr', 'recruitment'] },
    { word: 'resume', phonetic: '/ˈrezjuːmeɪ/', partOfSpeech: 'noun', meaning: 'hồ sơ xin việc, CV', definition: 'A document listing qualifications and experience', examples: [{ english: 'Please send your resume and cover letter.', vietnamese: 'Vui lòng gửi CV và thư xin việc của bạn.' }], topic: hrTopic._id, level: 'beginner', tags: ['hr', 'job'] },
    { word: 'probation', phonetic: '/proʊˈbeɪʃən/', partOfSpeech: 'noun', meaning: 'thời gian thử việc', definition: 'Trial period for a new employee', examples: [{ english: 'The probation period is three months.', vietnamese: 'Thời gian thử việc là ba tháng.' }], topic: hrTopic._id, level: 'intermediate', tags: ['hr'] },
    { word: 'turnover', phonetic: '/ˈtɜːrnoʊvər/', partOfSpeech: 'noun', meaning: 'tỷ lệ nghỉ việc; doanh thu', definition: 'Rate at which employees leave and are replaced', examples: [{ english: 'High employee turnover increases recruitment costs.', vietnamese: 'Tỷ lệ nghỉ việc cao làm tăng chi phí tuyển dụng.' }], topic: hrTopic._id, level: 'intermediate', tags: ['hr'] },
    { word: 'compensation', phonetic: '/ˌkɒmpənˈseɪʃən/', partOfSpeech: 'noun', meaning: 'thù lao, bồi thường', definition: 'Payment received for work or services', examples: [{ english: 'The compensation package includes salary and benefits.', vietnamese: 'Gói thù lao bao gồm lương và phúc lợi.' }], topic: hrTopic._id, level: 'intermediate', tags: ['hr', 'salary'] },
    { word: 'appraisal', phonetic: '/əˈpreɪzəl/', partOfSpeech: 'noun', meaning: 'đánh giá (nhân viên)', definition: 'Formal assessment of an employee\'s performance', examples: [{ english: 'Annual performance appraisals are conducted in December.', vietnamese: 'Đánh giá hiệu suất hàng năm được thực hiện vào tháng 12.' }], topic: hrTopic._id, level: 'intermediate', tags: ['hr', 'management'] },
    { word: 'orientation', phonetic: '/ˌɔːriənˈteɪʃən/', partOfSpeech: 'noun', meaning: 'định hướng (nhân viên mới)', definition: 'Introduction program for new employees', examples: [{ english: 'New employees must attend the orientation session.', vietnamese: 'Nhân viên mới phải tham dự buổi định hướng.' }], topic: hrTopic._id, level: 'intermediate', tags: ['hr', 'training'] },
    { word: 'severance', phonetic: '/ˈsevərəns/', partOfSpeech: 'noun', meaning: 'trợ cấp thôi việc', definition: 'Pay given when employment ends', examples: [{ english: 'The severance package was equal to two months\' salary.', vietnamese: 'Gói trợ cấp thôi việc tương đương hai tháng lương.' }], topic: hrTopic._id, level: 'upper-intermediate', tags: ['hr', 'salary'] },
    { word: 'grievance', phonetic: '/ˈɡriːvəns/', partOfSpeech: 'noun', meaning: 'khiếu nại, bất bình', definition: 'Official complaint by an employee', examples: [{ english: 'The employee filed a grievance with HR.', vietnamese: 'Nhân viên nộp khiếu nại lên phòng HR.' }], topic: hrTopic._id, level: 'upper-intermediate', tags: ['hr', 'legal'] },
    { word: 'headhunt', phonetic: '/ˈhedhʌnt/', partOfSpeech: 'verb', meaning: 'săn đầu người (tuyển nhân tài)', definition: 'To recruit talent from other companies', examples: [{ english: 'The company was headhunted for the director position.', vietnamese: 'Công ty tìm kiếm nhân tài từ bên ngoài cho vị trí giám đốc.' }], topic: hrTopic._id, level: 'upper-intermediate', tags: ['hr', 'recruitment'] },
    { word: 'payroll', phonetic: '/ˈpeɪroʊl/', partOfSpeech: 'noun', meaning: 'bảng lương', definition: 'List of employees and their salaries', examples: [{ english: 'HR processes the payroll every two weeks.', vietnamese: 'HR xử lý bảng lương mỗi hai tuần.' }], topic: hrTopic._id, level: 'intermediate', tags: ['hr', 'salary'] },
    { word: 'contract', phonetic: '/ˈkɒntrækt/', partOfSpeech: 'noun', meaning: 'hợp đồng', definition: 'A legally binding agreement', examples: [{ english: 'Please read the employment contract carefully.', vietnamese: 'Vui lòng đọc kỹ hợp đồng lao động.' }], topic: hrTopic._id, level: 'beginner', tags: ['hr', 'legal'] },
    { word: 'reference', phonetic: '/ˈrefərəns/', partOfSpeech: 'noun', meaning: 'thư giới thiệu, người giới thiệu', definition: 'A person who can vouch for someone\'s character', examples: [{ english: 'Please provide two professional references.', vietnamese: 'Vui lòng cung cấp hai người giới thiệu chuyên nghiệp.' }], topic: hrTopic._id, level: 'intermediate', tags: ['hr', 'recruitment'] },
    { word: 'freelance', phonetic: '/ˈfriːlæns/', partOfSpeech: 'adjective', meaning: 'làm tự do, freelance', definition: 'Working independently for various employers', examples: [{ english: 'She works as a freelance graphic designer.', vietnamese: 'Cô ấy làm thiết kế đồ họa freelance.' }], topic: hrTopic._id, level: 'beginner', tags: ['work', 'employment'] },
    { word: 'outsource', phonetic: '/ˈaʊtsɔːrs/', partOfSpeech: 'verb', meaning: 'thuê ngoài', definition: 'To use external resources for business functions', examples: [{ english: 'We outsource our IT support to a third-party company.', vietnamese: 'Chúng tôi thuê ngoài hỗ trợ IT cho một công ty bên thứ ba.' }], topic: hrTopic._id, level: 'intermediate', tags: ['business', 'hr'] },
    { word: 'workforce', phonetic: '/ˈwɜːrkfɔːrs/', partOfSpeech: 'noun', meaning: 'lực lượng lao động', definition: 'All the people engaged in work', examples: [{ english: 'The company has a diverse workforce of 500 employees.', vietnamese: 'Công ty có lực lượng lao động đa dạng gồm 500 nhân viên.' }], topic: hrTopic._id, level: 'intermediate', tags: ['hr', 'business'] },
    { word: 'exempt', phonetic: '/ɪɡˈzempt/', partOfSpeech: 'adjective', meaning: 'được miễn, không phải chịu', definition: 'Free from an obligation or liability', examples: [{ english: 'Senior managers are exempt from overtime pay.', vietnamese: 'Quản lý cấp cao được miễn trả phụ cấp làm thêm giờ.' }], topic: hrTopic._id, level: 'upper-intermediate', tags: ['hr', 'legal'] },
    { word: 'retention', phonetic: '/rɪˈtenʃən/', partOfSpeech: 'noun', meaning: 'giữ chân nhân viên', definition: 'Keeping employees in the organization', examples: [{ english: 'Employee retention is a priority for HR.', vietnamese: 'Giữ chân nhân viên là ưu tiên của HR.' }], topic: hrTopic._id, level: 'intermediate', tags: ['hr'] },
    { word: 'conducive', phonetic: '/kənˈdjuːsɪv/', partOfSpeech: 'adjective', meaning: 'có lợi, thuận lợi', definition: 'Contributing to or producing a result', examples: [{ english: 'A positive work environment is conducive to productivity.', vietnamese: 'Môi trường làm việc tích cực có lợi cho năng suất.' }], topic: hrTopic._id, level: 'upper-intermediate', tags: ['work', 'environment'] },
    { word: 'meritocracy', phonetic: '/ˌmerɪˈtɒkrəsi/', partOfSpeech: 'noun', meaning: 'chế độ nhân tài', definition: 'System where advancement is based on ability', examples: [{ english: 'The company operates on a meritocracy principle.', vietnamese: 'Công ty hoạt động theo nguyên tắc nhân tài.' }], topic: hrTopic._id, level: 'advanced', tags: ['hr', 'management'] },

    // Technology (20 từ)
    { word: 'bandwidth', phonetic: '/ˈbændwɪdθ/', partOfSpeech: 'noun', meaning: 'băng thông', definition: 'Capacity for data transmission', examples: [{ english: 'We need more bandwidth for video conferences.', vietnamese: 'Chúng ta cần băng thông lớn hơn cho hội nghị video.' }], topic: techTopic._id, level: 'intermediate', tags: ['technology', 'internet'] },
    { word: 'encryption', phonetic: '/ɪnˈkrɪpʃən/', partOfSpeech: 'noun', meaning: 'mã hóa', definition: 'Converting data into a coded form', examples: [{ english: 'All sensitive data is protected by encryption.', vietnamese: 'Tất cả dữ liệu nhạy cảm được bảo vệ bằng mã hóa.' }], topic: techTopic._id, level: 'upper-intermediate', tags: ['technology', 'security'] },
    { word: 'interface', phonetic: '/ˈɪntərfeɪs/', partOfSpeech: 'noun', meaning: 'giao diện', definition: 'Point where two systems interact', examples: [{ english: 'The user interface is intuitive and easy to use.', vietnamese: 'Giao diện người dùng trực quan và dễ sử dụng.' }], topic: techTopic._id, level: 'intermediate', tags: ['technology', 'design'] },
    { word: 'algorithm', phonetic: '/ˈælɡərɪðəm/', partOfSpeech: 'noun', meaning: 'thuật toán', definition: 'A set of rules for solving a problem', examples: [{ english: 'The search algorithm ranks pages by relevance.', vietnamese: 'Thuật toán tìm kiếm xếp hạng trang theo mức độ liên quan.' }], topic: techTopic._id, level: 'upper-intermediate', tags: ['technology', 'programming'] },
    { word: 'cloud computing', phonetic: '/klaʊd kəmˈpjuːtɪŋ/', partOfSpeech: 'phrase', meaning: 'điện toán đám mây', definition: 'Delivery of computing services over the internet', examples: [{ english: 'We store all files using cloud computing.', vietnamese: 'Chúng tôi lưu trữ tất cả tệp bằng điện toán đám mây.' }], topic: techTopic._id, level: 'intermediate', tags: ['technology'] },
    { word: 'cybersecurity', phonetic: '/ˌsaɪbərsɪˈkjʊərɪti/', partOfSpeech: 'noun', meaning: 'an ninh mạng', definition: 'Protection of computer systems from attack', examples: [{ english: 'Cybersecurity is a top priority for all businesses.', vietnamese: 'An ninh mạng là ưu tiên hàng đầu của tất cả các doanh nghiệp.' }], topic: techTopic._id, level: 'intermediate', tags: ['technology', 'security'] },
    { word: 'scalability', phonetic: '/ˌskeɪləˈbɪlɪti/', partOfSpeech: 'noun', meaning: 'khả năng mở rộng', definition: 'Capacity to handle growth', examples: [{ english: 'The system\'s scalability is essential for future growth.', vietnamese: 'Khả năng mở rộng của hệ thống là điều cần thiết cho sự tăng trưởng trong tương lai.' }], topic: techTopic._id, level: 'upper-intermediate', tags: ['technology', 'business'] },
    { word: 'debug', phonetic: '/diːˈbʌɡ/', partOfSpeech: 'verb', meaning: 'gỡ lỗi', definition: 'To identify and fix errors in software', examples: [{ english: 'The developer spent hours debugging the code.', vietnamese: 'Nhà phát triển dành hàng giờ để gỡ lỗi mã.' }], topic: techTopic._id, level: 'intermediate', tags: ['programming', 'technology'] },
    { word: 'prototype', phonetic: '/ˈproʊtətaɪp/', partOfSpeech: 'noun', meaning: 'nguyên mẫu, bản thử nghiệm', definition: 'An early model of a product', examples: [{ english: 'The team built a prototype to test the new feature.', vietnamese: 'Nhóm đã xây dựng nguyên mẫu để kiểm tra tính năng mới.' }], topic: techTopic._id, level: 'intermediate', tags: ['technology', 'development'] },
    { word: 'iteration', phonetic: '/ˌɪtəˈreɪʃən/', partOfSpeech: 'noun', meaning: 'vòng lặp, chu kỳ phát triển', definition: 'Repetition of a process to improve it', examples: [{ english: 'Each iteration of the product improved based on feedback.', vietnamese: 'Mỗi vòng lặp của sản phẩm được cải thiện dựa trên phản hồi.' }], topic: techTopic._id, level: 'upper-intermediate', tags: ['technology', 'agile'] },
    { word: 'downtime', phonetic: '/ˈdaʊntaɪm/', partOfSpeech: 'noun', meaning: 'thời gian ngừng hoạt động', definition: 'Period when a system is not working', examples: [{ english: 'We experienced 2 hours of downtime last night.', vietnamese: 'Chúng tôi gặp 2 giờ ngừng hoạt động tối qua.' }], topic: techTopic._id, level: 'intermediate', tags: ['technology', 'server'] },
    { word: 'migration', phonetic: '/maɪˈɡreɪʃən/', partOfSpeech: 'noun', meaning: 'di chuyển (dữ liệu, hệ thống)', definition: 'Moving data from one system to another', examples: [{ english: 'The data migration to the new server took 48 hours.', vietnamese: 'Việc di chuyển dữ liệu sang máy chủ mới mất 48 giờ.' }], topic: techTopic._id, level: 'upper-intermediate', tags: ['technology', 'data'] },
    { word: 'integration', phonetic: '/ˌɪntɪˈɡreɪʃən/', partOfSpeech: 'noun', meaning: 'tích hợp', definition: 'Combining different software systems', examples: [{ english: 'The integration of the new system was seamless.', vietnamese: 'Việc tích hợp hệ thống mới rất suôn sẻ.' }], topic: techTopic._id, level: 'intermediate', tags: ['technology'] },
    { word: 'automation', phonetic: '/ˌɔːtəˈmeɪʃən/', partOfSpeech: 'noun', meaning: 'tự động hóa', definition: 'Use of technology to perform tasks automatically', examples: [{ english: 'Automation has improved our manufacturing efficiency.', vietnamese: 'Tự động hóa đã cải thiện hiệu quả sản xuất của chúng tôi.' }], topic: techTopic._id, level: 'intermediate', tags: ['technology', 'business'] },
    { word: 'artificial intelligence', phonetic: '/ˌɑːrtɪˈfɪʃəl ɪnˈtelɪdʒəns/', partOfSpeech: 'phrase', meaning: 'trí tuệ nhân tạo', definition: 'Computer systems that perform human-like tasks', examples: [{ english: 'Artificial intelligence is transforming many industries.', vietnamese: 'Trí tuệ nhân tạo đang chuyển đổi nhiều ngành công nghiệp.' }], topic: techTopic._id, level: 'intermediate', tags: ['technology', 'AI'] },
    { word: 'agile', phonetic: '/ˈædʒaɪl/', partOfSpeech: 'adjective', meaning: 'nhanh nhẹn, linh hoạt (phương pháp phát triển)', definition: 'A flexible approach to software development', examples: [{ english: 'We use agile methodology to manage our projects.', vietnamese: 'Chúng tôi sử dụng phương pháp agile để quản lý dự án.' }], topic: techTopic._id, level: 'intermediate', tags: ['technology', 'management'] },
    { word: 'repository', phonetic: '/rɪˈpɒzɪtɔːri/', partOfSpeech: 'noun', meaning: 'kho lưu trữ (code)', definition: 'A storage location for code', examples: [{ english: 'All code is stored in the company repository.', vietnamese: 'Tất cả code được lưu trong kho lưu trữ của công ty.' }], topic: techTopic._id, level: 'intermediate', tags: ['programming', 'technology'] },
    { word: 'latency', phonetic: '/ˈleɪtənsi/', partOfSpeech: 'noun', meaning: 'độ trễ', definition: 'Time delay in data transmission', examples: [{ english: 'High latency causes slow loading times.', vietnamese: 'Độ trễ cao gây ra thời gian tải chậm.' }], topic: techTopic._id, level: 'upper-intermediate', tags: ['technology', 'network'] },
    { word: 'virtualization', phonetic: '/ˌvɜːrtʃuəlaɪˈzeɪʃən/', partOfSpeech: 'noun', meaning: 'ảo hóa', definition: 'Creating a virtual version of hardware/software', examples: [{ english: 'Virtualization reduces the need for physical servers.', vietnamese: 'Ảo hóa giảm nhu cầu về máy chủ vật lý.' }], topic: techTopic._id, level: 'advanced', tags: ['technology', 'server'] },
    { word: 'troubleshoot', phonetic: '/ˈtrʌblʃuːt/', partOfSpeech: 'verb', meaning: 'khắc phục sự cố', definition: 'To identify and resolve problems', examples: [{ english: 'The IT team will troubleshoot the network issue.', vietnamese: 'Nhóm IT sẽ khắc phục sự cố mạng.' }], topic: techTopic._id, level: 'intermediate', tags: ['technology', 'support'] }
  ]);

  console.log('✅ Seed vocab xong (100 từ)');
};

const runSeed = async () => {
  try {
    await connectDB();
    console.log('🌱 Bắt đầu seed dữ liệu...\n');

    await seedUsers();
    await seedTests();
    await seedCourses();
    await seedReadings();
    await seedWriting();
    await seedVocab();

    console.log('\n✅ Seed dữ liệu hoàn tất!');
    console.log('📧 Admin: admin@dautoeic.vn / Admin@123');
    console.log('👤 User: user1@example.com / User@12345');

    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi seed:', error);
    process.exit(1);
  }
};

runSeed();
