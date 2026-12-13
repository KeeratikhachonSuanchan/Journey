export type DayColor = "blue" | "orange" | "violet" | "amber" | "emerald";

export type ExerciseTag = "cable" | "acl";

export type Exercise = {
  name: string;
  sets: string;
  note: string;
  videoUrl?: string;
  tags?: ExerciseTag[];
};

export type SessionRow = {
  label: string;
  duration: string;
  note: string;
};

export type DualModeDay = {
  kind: "dual";
  key: string;
  weekday: string;
  dayType: string;
  badge: string;
  color: DayColor;
  title: string;
  subtitle: string;
  aclAware?: boolean;
  gym: Exercise[];
  home: Exercise[];
};

export type SingleModeDay = {
  kind: "single";
  key: string;
  weekday: string;
  dayType: string;
  badge: string;
  color: DayColor;
  title: string;
  subtitle: string;
  columns: [string, string, string];
  rows: SessionRow[];
  tip?: string;
};

export type RestDay = {
  kind: "rest";
  weekday: string;
};

export type DayPlan = DualModeDay | SingleModeDay | RestDay;

const yt = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const weekPlan: DayPlan[] = [
  {
    kind: "dual",
    key: "lower",
    weekday: "จันทร์",
    dayType: "Lower",
    badge: "Legs",
    color: "orange",
    title: "วันจันทร์ — Lower (เข่า / สะโพก / ขา)",
    subtitle: "ท่าละ 2 เซต · เหลือแรง 3-4 ครั้ง · พัก 60-90 วิ · ~35 นาที",
    aclAware: true,
    gym: [
      {
        name: "Glute Bridge",
        sets: "2 × 10-12",
        videoUrl: yt("Glute Bridge 3 steps to proper form"),
        note: "บีบก้นค้างด้านบน 1-2 วิ · ง่ายไปให้วางดัมเบลบนสะโพก",
      },
      {
        name: "Clamshell",
        sets: "2 × 12-15/ข้าง",
        videoUrl: yt("clamshell exercise demo Maryke Louw sports injury physio"),
        note: "หมุนที่สะโพก ไม่บิดเอว · ตึงหลังล่างแปลว่าสะโพกกลิ้งไปข้างหลัง",
      },
      {
        name: "Step-Up (บันไดขั้นแรก)",
        sets: "2 × 8-10/ข้าง",
        videoUrl: yt("Step Ups Physio Logic"),
        note: "เข่าชี้ตามนิ้วเท้าที่ 2 ไม่บิดเข้าใน · ลงช้าๆ · เข่าเกิน 2/10 เปลี่ยนเป็น Split Squat ย่อตื้น + TKE",
        tags: ["acl"],
      },
      {
        name: "Dumbbell Romanian Deadlift",
        sets: "2 × 8-12",
        videoUrl: yt("Dumbbell RDL for Beginners"),
        note: "ข้างละ 10 กก. (ปรับจาก 7 ธ.ค.) · หลังตรง ดันสะโพกไปข้างหลัง",
      },
      {
        name: "Single-Leg Calf Raise",
        sets: "2 × 10-15/ข้าง",
        videoUrl: yt("Single Leg Calf Raise variations"),
        note: "ยืนขอบ step · ลงสุดขึ้นสุด ช้าๆ · ช่วยเรื่องวิ่งและข้อเท้า",
      },
      {
        name: "Side Plank",
        sets: "2 × 20-30 วิ/ข้าง",
        videoUrl: yt("Side Plank Proper Form 5 Progressions"),
        note: "ลำตัวตรงจากหัวถึงเท้า · ทำไม่ไหวให้วางเข่า",
      },
    ],
    home: [
      {
        name: "Dumbbell Glute Bridge",
        sets: "2 × 10-12",
        videoUrl: yt("Glute Bridge 3 steps to proper form"),
        note: "นอนบนพื้น · วางดัมเบล 1-2 ลูกบนสะโพก · ทำครบ 12 ครั้งง่ายแล้ว → ทำทีละขา (Single-Leg Glute Bridge)",
      },
      {
        name: "Clamshell",
        sets: "2 × 12-15/ข้าง",
        videoUrl: yt("clamshell exercise demo Maryke Louw sports injury physio"),
        note: "ไม่ต้องใช้อุปกรณ์ · ทำบนพื้นหรือเตียง",
      },
      {
        name: "Split Squat ย่อตื้น",
        sets: "2 × 8-10/ข้าง",
        videoUrl: yt("split squat for knee pain physio"),
        note: "ใช้แทน step-up เมื่อไม่มีบันได · ย่อแค่ครึ่งทาง · เข่าไม่บิดเข้าใน",
        tags: ["acl"],
      },
      {
        name: "Dumbbell Romanian Deadlift",
        sets: "2 × 8-12",
        videoUrl: yt("Dumbbell RDL for Beginners"),
        note: "ดัมเบลข้างละ 9.5 กก. · ลดลงช้า 3 วิ · เบาไปแล้ว → B-Stance RDL (เท้าหลังแตะพื้นเบาๆ ลงน้ำหนักขาหน้า)",
      },
      {
        name: "Single-Leg Calf Raise",
        sets: "2 × 10-15/ข้าง",
        videoUrl: yt("Single Leg Calf Raise variations"),
        note: "ยืนขอบประตูหรือพื้นเรียบ · จับผนังทรงตัว",
      },
      {
        name: "Side Plank",
        sets: "2 × 20-30 วิ/ข้าง",
        videoUrl: yt("Side Plank Proper Form 5 Progressions"),
        note: "ทำไม่ไหวให้วางเข่า",
      },
    ],
  },
  { kind: "rest", weekday: "อังคาร" },
  {
    kind: "dual",
    key: "upper-a",
    weekday: "พุธ",
    dayType: "Upper A",
    badge: "Push+Pull",
    color: "blue",
    title: "วันพุธ — Upper A",
    subtitle: "อก / ไหล่ / หลัง / core · ท่าละ 2 เซต · ~30 นาที",
    gym: [
      {
        name: "Push-Up",
        sets: "2 × 8-12",
        videoUrl: yt("How To Do The Perfect Push-Up Dr Mike"),
        note: "ทำได้ไม่ถึง 8 ครั้งโดยสะโพกไม่ตก → วางมือบนม้านั่ง (Incline Push-Up)",
      },
      {
        name: "Seated DB Shoulder Press",
        sets: "2 × 8-12",
        videoUrl: yt("Seated Dumbbell Shoulder Press tutorial"),
        note: "เริ่มข้างละ 7.5-10 กก. · นั่งพิงม้านั่งปรับเอียง",
      },
      {
        name: "Dumbbell Single-Arm Row",
        sets: "2 × 8-12/ข้าง",
        videoUrl: yt("Single-Arm Dumbbell Row on a Bench"),
        note: "เริ่ม 12.5-15 กก. · วางเข่าและมือบนม้านั่ง",
      },
      {
        name: "Cable Face Pull",
        sets: "2 × 12-15",
        videoUrl: yt("Cable Face Pull Exercise Library"),
        note: "น้ำหนักเบา · จบท่ามือกางกว้าง นิ้วโป้งชี้หลัง ไหล่หมุนออก",
        tags: ["cable"],
      },
      {
        name: "Plank",
        sets: "2 × 30-45 วิ",
        videoUrl: yt("Perfect Plank technique common mistakes"),
        note: "สะโพกไม่ตก ไม่โด่ง · บีบก้นตลอด",
      },
    ],
    home: [
      {
        name: "Push-Up",
        sets: "2 × 8-12",
        videoUrl: yt("How To Do The Perfect Push-Up Dr Mike"),
        note: "ฟอร์มเสีย → วางมือบนโต๊ะหรือเตียง",
      },
      {
        name: "DB Shoulder Press (นั่งพิงผนัง)",
        sets: "2 × 8-12",
        videoUrl: yt("Seated Dumbbell Shoulder Press tutorial"),
        note: "นั่งบนพื้นหลังพิงผนัง หรือยืนทำ · เริ่มข้างละ 7.5 กก. แล้วขยับไป 9.5",
      },
      {
        name: "Dumbbell Single-Arm Row",
        sets: "2 × 8-12/ข้าง",
        videoUrl: yt("Single-Arm Dumbbell Row on a Bench"),
        note: "วางมือและเข่าบนเตียง · 9.5 กก. เบาไป → ทำ 12-15 ครั้ง ลดลงช้า 3 วิ ค้างด้านบน 1 วิ",
      },
      {
        name: "Dumbbell Rear Delt Raise",
        sets: "2 × 12-15",
        videoUrl: yt("Dumbbell Rear Delt Raise bent over tutorial"),
        note: "ใช้แทน face pull ที่ห้อง · ดัมเบลเบา ก้มตัว กางแขนออกข้าง",
      },
      {
        name: "Plank",
        sets: "2 × 30-45 วิ",
        videoUrl: yt("Perfect Plank technique common mistakes"),
        note: "สะโพกไม่ตก ไม่โด่ง",
      },
    ],
  },
  {
    kind: "single",
    key: "football",
    weekday: "พฤหัส",
    dayType: "เตะบอล ⚽",
    badge: "ถ้ามี",
    color: "amber",
    title: "วันพฤหัส — เตะบอล ⚽ (ถ้ามี)",
    subtitle: "ไม่มีเตะ → พัก หรือเดินชัน 30-45 นาที · สัปดาห์ที่เตะ → งดวิ่งวันอาทิตย์",
    columns: ["ช่วง", "เวลา", "รายละเอียด"],
    rows: [
      {
        label: "Warm Up",
        duration: "10 นาที",
        note: "เดินเร็ว → จ็อกเบา → leg swing → hip circle → lateral shuffle",
      },
      {
        label: "เตะบอล",
        duration: "60-90 นาที",
        note: "ตั้งนาฬิกา 60-75 นาที เล่นสลับพัก · กินเพิ่มได้ แต่ไม่ต้องชดเชยตามแคลอรี่ในนาฬิกา (มักสูงเกินจริง)",
      },
      {
        label: "Cool Down",
        duration: "10 นาที",
        note: "ยืด quad + hamstring + calf · ดื่มน้ำเพิ่ม 1-1.5 ลิตร",
      },
      {
        label: "เช้าวันศุกร์",
        duration: "เช็ก",
        note: "ลงบันไดเข่าเกิน 2/10 หรือ HRV ต่ำกว่า 140 → ทำ Upper B แบบเบาลง (ลดเซตหรือน้ำหนัก)",
      },
    ],
  },
  {
    kind: "dual",
    key: "upper-b",
    weekday: "ศุกร์",
    dayType: "Upper B",
    badge: "Pull+Push",
    color: "violet",
    title: "วันศุกร์ — Upper B",
    subtitle: "หลัง / อกบน / ท่าทาง / core · ท่าละ 2 เซต · ~30 นาที",
    gym: [
      {
        name: "Negative Pull-Up (Power Tower)",
        sets: "2 × 3-5",
        videoUrl: yt("Negative pull-up for beginners"),
        note: "ขึ้นไปค้างด้านบน แล้วโหนลงช้าๆ 3-5 วิ · ยังทำไม่ได้ → Half-Kneeling Lat Pulldown แทน",
      },
      {
        name: "Half-Kneeling Lat Pulldown",
        sets: "2 × 8-12",
        videoUrl: yt("Half Kneeling Lat Pulldown"),
        note: "ทางเลือกแทน negative pull-up · คุกเข่าหน้า functional trainer",
        tags: ["cable"],
      },
      {
        name: "Seated Cable Row",
        sets: "2 × 8-12",
        videoUrl: yt("Seated Cable Row Inspire FT2"),
        note: "คลิปใช้เครื่องแบบเดียวกับในยิมคอนโด · หลังตรง ดึงมาหาสะดือ",
        tags: ["cable"],
      },
      {
        name: "Incline DB Press",
        sets: "2 × 8-12",
        videoUrl: yt("Incline Dumbbell Bench Press tutorial"),
        note: "ม้านั่งเอียง 30-45 องศา · ศอกไม่กางเกิน 45-70 องศา",
      },
      {
        name: "Wall Angel",
        sets: "2 × 10",
        videoUrl: yt("Wall Angels Posture Exercise"),
        note: "หลังล่างและหลังมือแนบผนังตลอด",
      },
      {
        name: "Dead Bug",
        sets: "2 × 8/ข้าง",
        videoUrl: yt("How to do a Dead Bug NASM"),
        note: "หลังล่างแนบพื้นตลอด · ช้าๆ หายใจออกตอนเหยียด",
      },
    ],
    home: [
      {
        name: "Dumbbell Bent-Over Row (สองมือ)",
        sets: "2 × 8-12",
        videoUrl: yt("Dumbbell Bent Over Row tutorial"),
        note: "ใช้แทน pull-up/pulldown · ก้ม 45 องศา หลังตรง",
      },
      {
        name: "Dumbbell Floor Press",
        sets: "2 × 8-12",
        videoUrl: yt("Dumbbell Floor Press tutorial"),
        note: "ใช้แทน incline press เมื่อไม่มีม้านั่ง · นอนบนพื้น ศอกแตะพื้นแล้วดันขึ้น",
      },
      {
        name: "Dumbbell Pullover (นอนพื้น)",
        sets: "2 × 10-12",
        videoUrl: yt("dumbbell pullover on floor tutorial"),
        note: "ใช้แทน pull-up/pulldown ที่ห้อง · ถือดัมเบลลูกเดียวสองมือ ศอกงอเล็กน้อย ลดลงเหนือหัวเท่าที่หลังล่างยังแนบพื้น",
      },
      {
        name: "Wall Angel",
        sets: "2 × 10",
        videoUrl: yt("Wall Angels Posture Exercise"),
        note: "หลังล่างและหลังมือแนบผนังตลอด",
      },
      {
        name: "Dead Bug",
        sets: "2 × 8/ข้าง",
        videoUrl: yt("How to do a Dead Bug NASM"),
        note: "หลังล่างแนบพื้นตลอด",
      },
    ],
  },
  { kind: "rest", weekday: "เสาร์" },
  {
    kind: "single",
    key: "run",
    weekday: "อาทิตย์",
    dayType: "วิ่ง Easy",
    badge: "Run",
    color: "emerald",
    title: "วันอาทิตย์ — วิ่ง Easy",
    subtitle: "5-8 กม. · HR ไม่เกิน 148 · สัปดาห์ที่เตะบอลให้งดวิ่ง",
    columns: ["ตัวเลือก", "เวลา/ระยะ", "หมายเหตุ"],
    rows: [
      {
        label: "🏃 วิ่ง Easy (สัปดาห์ที่ไม่เตะบอล)",
        duration: "5-8 กม.",
        note: "HR ไม่เกิน 148 · ช้าจนพูดเป็นประโยคได้ · ไม่ต้องเพิ่มระยะจนกว่าจะมีแผนงานวิ่ง",
      },
      {
        label: "🚶 เดินชัน / เดินเร็ว (สัปดาห์ที่เตะบอล)",
        duration: "30-45 นาที",
        note: "ลู่วิ่งปรับชัน หรือพักไปเลยก็ได้",
      },
      {
        label: "📋 เช้าวันจันทร์",
        duration: "เช็ก",
        note: "ลงบันไดเข่าเกิน 2/10 → วันขาตัด step-up ใช้ split squat ย่อตื้น + TKE หรือเลื่อนวันขาไปวันอังคาร",
      },
    ],
    tip: "ถ้าไม่ได้ลงงานวิ่ง วิ่ง Easy อย่างน้อยเดือนละ 2 ครั้ง เพื่อรักษาความฟิตที่สร้างไว้จากฮาล์ฟมาราธอน",
  },
];

export const heroStats: { value: string; label: string; className?: string }[] = [
  { value: "3", label: "วันเวท/สัปดาห์" },
  { value: "30-40", label: "นาที/ครั้ง" },
  { value: "+1", label: "วิ่ง หรือ เตะบอล", className: "text-emerald-600 dark:text-emerald-400" },
  { value: "GYM", label: "ฟิตเนสคอนโด", className: "text-primary" },
  { value: "HOME", label: "ดัมเบลที่ห้อง", className: "text-orange-500 dark:text-orange-400" },
];

export const aclNote =
  "⚠️ เข่ามาก่อน — เจ็บเข่าเกิน 2/10 ระหว่างท่าไหนให้หยุดท่านั้น · ไม่ใช้ leg extension (กดลูกสะบ้า) · เลี่ยง jump squat, box jump · ใส่ knee sleeve เวลาเตะบอล";

export const nutrition = [
  { value: "1,600-1,800", unit: "kcal / วัน", label: "วันปกติ" },
  { value: "150g", unit: "โปรตีน / วัน", label: "อกไก่ ปลา ไข่" },
  { value: "2-3 L", unit: "น้ำ / วัน", label: "+1-1.5 L วันเหงื่อออกมาก" },
  { value: "+", unit: "วันเตะบอล / เวทหนัก", label: "กินเพิ่มได้ ไม่ชดเชยตามนาฬิกา" },
];

export const tips: { emoji: string; lead: string; rest: string }[] = [
  {
    emoji: "✅",
    lead: "เช็กก่อนเล่นเวททุกครั้ง",
    rest: "HRV 140 ขึ้นไป และเข่าตอนลงบันได 2/10 หรือต่ำกว่า · ไม่ผ่าน → เล่นเบาลง",
  },
  {
    emoji: "📈",
    lead: "2-3 สัปดาห์แรกทำท่าละ 2 เซต",
    rest: "ฟื้นตัวดี เข่าไม่มีอาการ HRV ปกติ → เพิ่มเป็น 3 เซต แล้วค่อยเพิ่มท่าเสริม (lateral raise, bicep curl, tricep pushdown) ท้าย Upper A/B",
  },
  {
    emoji: "🏋️",
    lead: "เพิ่มน้ำหนักเมื่อทำครบ 12 ครั้งแล้วยังเหลือแรง 3-4 ครั้ง",
    rest: "เพิ่มทีละขั้นดัมเบลเดียว (1-2.5 กก.)",
  },
  {
    emoji: "🔄",
    lead: "พลาดวันไม่เป็นไร",
    rest: "เลื่อนไปวันพักถัดไปได้ · ห้ามชดเชยด้วยการเล่นหนักขึ้น หรือเล่นส่วนบนสองวันติดกัน",
  },
  {
    emoji: "🌙",
    lead: "นอน 7.5-8 ชม.",
    rest: "มืดสนิท แอร์ 25 องศา · หยุดคาเฟอีนหลังบ่าย 2 · เล่นเวทดึกเกินสามทุ่มให้เลื่อนไปวันถัดไป",
  },
  {
    emoji: "⚖️",
    lead: "ดูน้ำหนักเฉลี่ยรายสัปดาห์",
    rest: "ชั่งตอนเช้าหลังตื่น ก่อนกิน · วัดรอบเอวระดับสะดือสัปดาห์ละครั้ง · ถ่ายรูป 3 มุมทุก 2-3 สัปดาห์",
  },
];
