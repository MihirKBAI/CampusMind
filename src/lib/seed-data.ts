import { Collection, Document, SuggestedQuestion, DocumentCategory } from '@/types';

export const SEED_COLLECTIONS: Collection[] = [
  {
    id: 'col-general',
    name: 'General College Administration',
    description: 'Admissions, overall fee structures, campus policies, academic calendar, library and hostels',
    created_at: new Date().toISOString(),
  },
  {
    id: 'col-cse',
    name: 'Department of Computer Science & Engineering',
    description: 'B.Tech CSE courses, AI/ML specialization, high performance computing labs, faculty contacts',
    created_at: new Date().toISOString(),
  },
  {
    id: 'col-ece',
    name: 'Department of Electronics & Communication',
    description: 'B.Tech ECE curriculum, VLSI labs, robotics projects, faculty details',
    created_at: new Date().toISOString(),
  },
  {
    id: 'col-mech',
    name: 'Department of Mechanical Engineering',
    description: 'CAD/CAM labs, automobile workshops, thermodynamics research',
    created_at: new Date().toISOString(),
  },
  {
    id: 'col-civil',
    name: 'Department of Civil Engineering',
    description: 'Structural engineering, surveying labs, environmental engineering',
    created_at: new Date().toISOString(),
  },
  {
    id: 'col-hostel',
    name: 'Hostel Affairs & Student Welfare',
    description: 'Hostel allotment, mess facilities, curfew timings, code of conduct',
    created_at: new Date().toISOString(),
  },
];

export interface SeedDocPayload {
  title: string;
  category: DocumentCategory;
  collectionId: string;
  fileType: 'pdf' | 'docx' | 'txt';
  pages: { pageNumber: number; text: string }[];
}

export const SEED_DOCUMENTS: SeedDocPayload[] = [
  {
    title: 'AIT Admission Brochure & Eligibility 2026-2027',
    category: 'admissions',
    collectionId: 'col-general',
    fileType: 'pdf',
    pages: [
      {
        pageNumber: 1,
        text: `ASHGROVE INSTITUTE OF TECHNOLOGY (AIT)
OFFICE OF ADMISSIONS - ACADEMIC YEAR 2026-2027

1. GENERAL ELIGIBILITY CRITERIA FOR UNDERGRADUATE (B.TECH) PROGRAMS:
- Candidates must have passed 10+2 or equivalent examination with Physics, Mathematics, and Chemistry/Computer Science as core subjects.
- Minimum aggregate score required is 65% in 10+2 for General category candidates (60% for SC/ST/PwD candidates).
- Valid score in State Engineering Entrance Exam (SEEE) or JEE Main 2026 is mandatory for merit-based counseling.
- Candidates awaiting final 10+2 results may apply provisionally, provided results are submitted by August 15, 2026.`,
      },
      {
        pageNumber: 2,
        text: `2. APPLICATION PROCEDURE & IMPORTANT DEADLINES:
- Online application opens: April 1, 2026 via the college portal (https://admissions.ashgrove.edu).
- Application Deadline: June 30, 2026 (5:00 PM IST).
- Round 1 Counseling & Document Verification: July 10-15, 2026.
- Round 2 Counseling: July 22-25, 2026.
- Commencement of Orientation & Classes: August 10, 2026.
- Application fee is non-refundable: $50 / Rs. 1,500.

3. MANDATORY DOCUMENTS REQUIRED DURING ADMISSION COUNSELING:
- 10th and 12th standard original mark sheets and 3 self-attested photocopies.
- JEE Main / SEEE Rank Card and Admit Card.
- Transfer Certificate (TC) and Migration Certificate from the previous institution.
- Character / Conduct Certificate from the last attended school.
- Category / Caste Certificate (if applicable, issued by competent authority).
- 6 recent passport-size colored photographs with white background.
- Medical Fitness Certificate certified by a registered medical practitioner.`,
      },
    ],
  },
  {
    title: 'AIT Annual Tuition & Hostel Fee Schedule 2026',
    category: 'fees',
    collectionId: 'col-general',
    fileType: 'pdf',
    pages: [
      {
        pageNumber: 1,
        text: `ASHGROVE INSTITUTE OF TECHNOLOGY - FINANCE OFFICE
OFFICIAL FEE STRUCTURE ACADEMIC YEAR 2026-2027

A. ANNUAL TUITION FEES BY DEPARTMENT:
- B.Tech in Computer Science & Engineering (CSE): $4,200 (Rs. 1,80,000) per annum.
- B.Tech in Electronics & Communication Engineering (ECE): $3,800 (Rs. 1,60,000) per annum.
- B.Tech in Mechanical Engineering (ME): $3,400 (Rs. 1,45,000) per annum.
- B.Tech in Civil Engineering (CE): $3,400 (Rs. 1,45,000) per annum.

B. ONE-TIME ADMISSION CHARGES (Paid at entry only):
- Caution Deposit (Refundable upon graduation): $250 (Rs. 10,000).
- Library & Lab Development Fund: $150 (Rs. 6,000).
- Identity Card, Alumni Life Membership & Orientation: $100 (Rs. 4,000).`,
      },
      {
        pageNumber: 2,
        text: `C. HOSTEL & MESS FEE DETAILS (Per Semester):
- Non-AC Double Sharing Room: $900 (Rs. 40,000) per semester.
- Non-AC Triple Sharing Room: $750 (Rs. 32,000) per semester.
- AC Double Sharing Room (Subject to availability): $1,300 (Rs. 58,000) per semester.
- Mandatory Mess Charges (4 meals/day - Breakfast, Lunch, High Tea, Dinner): $850 (Rs. 36,000) per semester.
- Hostel Caution Deposit (Refundable): $150 (Rs. 6,000).

D. PAYMENT SCHEDULE & PENALTIES:
- Semester 1 Fees due date: July 31, 2026.
- Semester 2 Fees due date: January 15, 2027.
- Late fee penalty of $5 (Rs. 200) per day applies for payments received up to 14 days after the deadline. Beyond 14 days, student registration is placed on administrative hold.`,
      },
    ],
  },
  {
    title: 'CSE Department Course Catalog & Laboratories',
    category: 'departments',
    collectionId: 'col-cse',
    fileType: 'pdf',
    pages: [
      {
        pageNumber: 1,
        text: `DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING
ASHGROVE INSTITUTE OF TECHNOLOGY

1. PROGRAM OVERVIEW & SPECIALIZATIONS:
The B.Tech in CSE offers a 4-year curriculum with elective tracks starting in Year 3:
- Track A: Artificial Intelligence and Machine Learning (Deep Learning, NLP, Computer Vision).
- Track B: Cloud Computing and Distributed Systems.
- Track C: Cybersecurity and Cryptography.
- Track D: Full-Stack Web and Mobile Engineering.

2. DEPARTMENT LABS & INFRASTRUCTURE:
- Alan Turing High Performance Computing Lab: Equipped with 32 NVIDIA RTX A6000 GPUs, accessible for research and capstone projects.
- Cloud Infrastructure Lab: 120 high-end workstations with Gigabit fiber connectivity.
- Systems & Network Security Lab: Isolated virtual sandbox environment for ethical hacking and malware analysis.`,
      },
      {
        pageNumber: 2,
        text: `3. FACULTY & ACADEMIC ADVISING:
- Head of Department: Dr. Evelyn Vance, Ph.D. (Distributed Systems). Office: Tech Block 3, Room 402. Email: hod.cse@ashgrove.edu.
- First Year Faculty Coordinator: Prof. Marcus Thorne. Email: m.thorne@ashgrove.edu.
- Research Inquiries: cse.research@ashgrove.edu.
- Lab Timings: Open Monday to Saturday from 8:00 AM to 9:00 PM. Weekend access requires lab coordinator approval.`,
      },
    ],
  },
  {
    title: 'ECE Department Curriculum & Embedded Systems Center',
    category: 'departments',
    collectionId: 'col-ece',
    fileType: 'pdf',
    pages: [
      {
        pageNumber: 1,
        text: `DEPARTMENT OF ELECTRONICS & COMMUNICATION ENGINEERING
ASHGROVE INSTITUTE OF TECHNOLOGY

1. B.TECH ECE CORE FOCUS AREAS:
- Signals and Systems, Digital Signal Processing (DSP), Microcontrollers & Embedded Systems, VLSI Design (Cadence / Synopsys tools), 5G Wireless Communications, and Robotics & Automation.

2. SPECIALIZED LAB FACILITIES:
- VLSI Design Studio: 40 workstations with industry-standard Cadence EDA tools for ASIC and FPGA synthesis.
- IoT & Robotics Automation Lab: STM32, ESP32, and Raspberry Pi kits with precision oscilloscopes and logic analyzers.
- High Frequency & Antenna Testing Chamber: Anechoic chamber up to 10 GHz.

3. FACULTY & CONTACTS:
- Head of Department: Dr. Rajesh Nair, Ph.D. (RF & Microwave). Office: Tech Block 2, Room 210. Email: hod.ece@ashgrove.edu.`,
      },
    ],
  },
  {
    title: 'Campus Hostels Rules, Facilities & Curfew Regulations',
    category: 'hostel',
    collectionId: 'col-hostel',
    fileType: 'pdf',
    pages: [
      {
        pageNumber: 1,
        text: `ASHGROVE INSTITUTE OF TECHNOLOGY - OFFICE OF RESIDENTIAL LIFE
HOSTEL RULES & CODE OF CONDUCT

1. HOSTEL BLOCKS:
- Oak Hall (Boys Hostel 1 & 2 - First & Second Year Students).
- Pine Hall (Boys Hostel 3 - Senior Students).
- Maple Hall (Girls Hostel 1 - Junior Students).
- Cedar Hall (Girls Hostel 2 - Senior Students).

2. CURFEW TIMINGS & IN-OUT PROTOCOLS:
- Main Campus Gate closing time: 9:30 PM strictly on weekdays; 10:00 PM on Saturdays and Sundays.
- Hostel In-time: All resident students must mark biometric attendance in their respective hostel lobbies by 10:00 PM.
- Late entries without prior approved warden pass will incur an official disciplinary warning on the first occurrence and a $25 fine on subsequent occurrences.`,
      },
      {
        pageNumber: 2,
        text: `3. NIGHT OUT & LEAVE PROCEDURE:
- Students requesting overnight leave must submit an electronic leave request on the Campus Portal (portal.ashgrove.edu/leave) at least 24 hours in advance.
- Leave requests require SMS/email OTP confirmation from the student's registered guardian/parents before warden approval.

4. MESS TIMINGS:
- Breakfast: 7:30 AM to 9:15 AM
- Lunch: 12:15 PM to 2:15 PM
- Evening Snacks & Tea: 5:00 PM to 6:15 PM
- Dinner: 7:45 PM to 9:30 PM
- Vegetarian and Non-Vegetarian counters are strictly segregated. Special dietary requests must be submitted to the Hostel Mess Committee.

5. ZERO TOLERANCE POLICY:
- Ragging in any form is a non-bailable offense under state law. 24x7 Anti-Ragging Helpline: +1-800-555-RAG (or internal extension 109).`,
      },
    ],
  },
  {
    title: 'Academic Calendar & Examination Guidelines 2026',
    category: 'academic_calendar',
    collectionId: 'col-general',
    fileType: 'pdf',
    pages: [
      {
        pageNumber: 1,
        text: `ASHGROVE INSTITUTE OF TECHNOLOGY - ACADEMIC REGISTRAR
ACADEMIC CALENDAR & EXAMINATION RULES (ODD SEMESTER 2026)

1. IMPORTANT DATES:
- August 10, 2026: Semester registration & orientation for freshmen.
- August 12, 2026: Commencement of lectures for all B.Tech batches.
- September 28 - October 3, 2026: Mid-Term Examination (Continuous Assessment Test 1).
- November 16 - 21, 2026: Practical Lab Examinations and Capstone Reviews.
- December 1 - 18, 2026: End-Semester Final Theory Examinations.
- December 22, 2026 - January 10, 2027: Winter Vacation / Internship Period.
- January 11, 2027: Even Semester classes commence.`,
      },
      {
        pageNumber: 2,
        text: `2. ATTENDANCE REQUIREMENT (75% RULE):
- Mandatory Minimum Attendance: Every student must maintain at least 75% attendance in each individual course theory and laboratory class to be eligible to write the End-Semester Examination.
- Medical Condonation: Students with attendance between 65% and 74% due to certified medical illness may apply for condonation to the Dean of Academic Affairs with approved hospital documentation.
- Students with attendance below 65% are strictly debarred from taking the end-semester examination and must repeat the course during summer term.

3. GRADING SYSTEM & CGPA CALCULATION:
- Letter grades: S (10.0), A (9.0), B (8.0), C (7.0), D (6.0), E (5.0), F (0.0 - Fail).
- Minimum passing grade is E (40% raw marks).`,
      },
    ],
  },
  {
    title: 'Central Library Timings, Digital Resources & Policy',
    category: 'library',
    collectionId: 'col-general',
    fileType: 'pdf',
    pages: [
      {
        pageNumber: 1,
        text: `AIT CENTRAL LIBRARY & LEARNING RESOURCE CENTER

1. OPERATIONAL HOURS:
- Monday to Friday: 8:00 AM to 11:00 PM.
- Saturdays and Sundays: 9:00 AM to 6:00 PM.
- During Mid-Term and Final Exam Weeks: 24-Hour Open Study Hall on 2nd Floor.

2. BORROWING PRIVILEGES & LOAN PERIODS:
- Undergraduate Students: 4 books for a loan duration of 14 days.
- Postgraduate & Research Scholars: 8 books for a loan duration of 30 days.
- Renewal: Books can be renewed online once for an additional 7 days if no reservation holds exist.
- Overdue fine: $0.50 (Rs. 10) per day per overdue book.

3. DIGITAL REPOSITORIES & JOURNAL ACCESS:
- Free on-campus and VPN access to IEEE Xplore, ACM Digital Library, SpringerLink, ScienceDirect, and JSTOR.
- Digital Library Lab with 60 terminals located on the 1st floor.`,
      },
    ],
  },
  {
    title: 'Training & Placement Statistics Report 2025-2026',
    category: 'placements',
    collectionId: 'col-general',
    fileType: 'pdf',
    pages: [
      {
        pageNumber: 1,
        text: `AIT CAREER DEVELOPMENT & PLACEMENT CELL
ANNUAL PLACEMENT HIGHLIGHTS (CLASS OF 2025)

1. KEY PLACEMENT FIGURES:
- Overall Placement Rate: 94.2% across all engineering departments.
- Highest International CTC Package Offered: $142,000 per annum.
- Highest Domestic CTC Package Offered: $52,000 (Rs. 44 LPA) by a Tier-1 Cloud Software firm.
- Average CTC across CSE & ECE: $12,500 (Rs. 10.4 LPA).
- Overall Median CTC: $9,500 (Rs. 8.0 LPA).
- Total Recruiter Companies Visiting Campus: 180+ companies.

2. TOP RECRUITERS & CORPORATE PARTNERS:
- Software & Tech: Google, Microsoft, NVIDIA, Amazon, Adobe, Oracle, Qualcomm, Cisco, TCS Digital.
- Core & Automotive: Tesla, Tata Motors, L&T Construction, Siemens, Texas Instruments, Bosch.
- Placement eligibility criteria: Students must maintain a minimum CGPA of 6.5 with no active backlogs.`,
      },
    ],
  },
  {
    title: 'Merit Scholarships & Financial Aid Guidelines',
    category: 'scholarships',
    collectionId: 'col-general',
    fileType: 'pdf',
    pages: [
      {
        pageNumber: 1,
        text: `AIT SCHOLARSHIPS & STUDENT FINANCIAL AID SCHEMES

1. DEAN'S MERIT SCHOLARSHIP:
- Top 5% of students in each engineering department achieving a CGPA of 9.2 or higher receive a 50% tuition fee waiver for the subsequent academic year.
- Top ranker (1st rank) in each department receives a 100% full tuition waiver.

2. NEED-BASED FINANCIAL ASSISTANCE (MEANS SCHOLARSHIP):
- Available for students whose gross annual family income is under $6,000 (Rs. 4,50,000).
- Provides up to 40% reimbursement on tuition fees plus free hostel lodging.
- Application window: Opens every year from August 15 to September 15 via the Student Welfare portal.

3. SPORTS & ATHLETIC EXCELLENCE SCHOLARSHIP:
- 30% tuition reduction for students representing the state or national teams in recognized sports tournaments.`,
      },
    ],
  },
];

export const SEED_SUGGESTED_QUESTIONS: SuggestedQuestion[] = [
  {
    id: 'sq-1',
    collection_id: 'col-general',
    question: 'What are the admission eligibility requirements for B.Tech?',
    category: 'admissions',
    is_active: true,
  },
  {
    id: 'sq-2',
    collection_id: 'col-general',
    question: 'What is the annual tuition fee for CSE and ECE?',
    category: 'fees',
    is_active: true,
  },
  {
    id: 'sq-3',
    collection_id: 'col-hostel',
    question: 'What are the hostel curfew timings and room charges?',
    category: 'hostel',
    is_active: true,
  },
  {
    id: 'sq-4',
    collection_id: 'col-general',
    question: 'What is the minimum attendance required for examinations?',
    category: 'academic_calendar',
    is_active: true,
  },
  {
    id: 'sq-5',
    collection_id: 'col-general',
    question: 'What are the central library opening hours and borrowing rules?',
    category: 'library',
    is_active: true,
  },
  {
    id: 'sq-6',
    collection_id: 'col-general',
    question: 'What were the highest and average placement packages last year?',
    category: 'placements',
    is_active: true,
  },
  {
    id: 'sq-7',
    collection_id: 'col-cse',
    question: 'What specialization tracks are offered in the CSE department?',
    category: 'departments',
    is_active: true,
  },
  {
    id: 'sq-8',
    collection_id: 'col-general',
    question: 'How do I apply for the Dean Merit Scholarship?',
    category: 'scholarships',
    is_active: true,
  },
];
