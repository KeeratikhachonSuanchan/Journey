export interface Dictionary {
  nav: {
    dashboard: string;
    finance: string;
    today: string;
    goals: string;
    workout: string;
    english: string;
  };
  common: {
    save: string;
    add: string;
    delete: string;
    back: string;
    optional: string;
    cancel: string;
    options: string;
  };
  dashboard: {
    title: string;
    thisMonthsBudget: string;
    viewFinance: string;
    noBudgetSet: string;
    setUpBudget: string;
    thisWeeksProgress: string;
    weeklyReview: string;
    goalsCard: string;
    habitsCard: string;
    noGoalsThisWeek: string;
    createOne: string;
    noActiveHabits: string;
    activeGoals: string;
    goalsAchieved: (achieved: number, total: number) => string;
    checkInsAchieved: (achieved: number, total: number) => string;
    heroPending: (count: number) => string;
    heroPendingSub: string;
    heroAllDone: string;
    heroAllDoneSub: string;
    heroNoItems: string;
    heroNoItemsSub: string;
    heroGoToToday: string;
  };
  finance: {
    title: string;
    monthlyReview: string;
    monthlyBudget: string;
    monthlyIncome: string;
    needsPercent: string;
    wantsPercent: string;
    savingsPercent: string;
    saveBudget: string;
    categories: string;
    categoryName: string;
    noCategoriesYet: string;
    addTransaction: string;
    addCategoriesFirst: string;
    amount: string;
    category: string;
    selectCategory: string;
    date: string;
    note: string;
    whatWasThisFor: string;
    transactions: (count: number) => string;
    noTransactionsThisMonth: string;
    of: string;
    target: string;
    remaining: string;
    over: string;
    backToFinance: string;
    scanSlip: string;
    scanSlipDialogTitle: string;
    scanSlipUploadLabel: string;
    scanSlipSubmit: string;
    scanSlipExtracting: string;
    scanSlipFailed: string;
  };
  review: {
    overall: string;
    withinPlan: string;
    overBudget: string;
    spentVsTarget: string;
    topCategories: string;
    noSpendingData: string;
  };
  goals: {
    title: string;
    newGoal: string;
    goalTitle: string;
    goalTitlePlaceholder: string;
    domain: string;
    periodStart: string;
    periodEnd: string;
    createGoal: string;
    editGoal: string;
    newHabit: string;
    habitTitlePlaceholder: string;
    cadence: string;
    duration: string;
    durationPlaceholder: string;
    durationMinutes: (minutes: number) => string;
    daysOfWeek: string;
    everyDay: string;
    weekdays: string;
    weekends: string;
    createHabit: string;
    editHabit: string;
    goalsCount: (count: number) => string;
    habitsCount: (count: number) => string;
    noGoalsYet: string;
    noHabitsYet: string;
    active: string;
    paused: string;
    backToGoals: string;
    delete: string;
    cancel: string;
    deleteGoalTitle: string;
    loadingDeletePreview: string;
    deleteGoalWarning: (info: {
      title: string;
      children: number;
      habits: number;
      reflections: number;
    }) => string;
    willDeleteChildren: string;
    deleteHabitTitle: string;
    deleteHabitWarning: (info: { title: string; reflections: number }) => string;
    reflectionHistory: (count: number) => string;
    noReflectionsYet: string;
    linkToGoal: string;
    none: string;
    forGoal: (title: string) => string;
    relatedItems: string;
    linkedHabits: (count: number) => string;
    childGoals: (count: number) => string;
    noLinkedHabits: string;
    noChildGoals: string;
  };
  goalsReview: {
    title: string;
    weekOf: (start: string, end: string) => string;
    goalsAchievement: string;
    habitsAchievement: string;
    goalsAchieved: (achieved: number, total: number) => string;
    checkInsAchieved: (achieved: number, total: number) => string;
    reasonsForMisses: (count: number) => string;
    noMissedReasons: string;
  };
  today: {
    title: string;
    noItemsToday: string;
    habits: string;
    outcome: string;
    whyPlaceholder: string;
    tag: string;
    toDoTab: (count: number) => string;
    completedTab: (count: number) => string;
    prevDay: string;
    nextDay: string;
    backToToday: string;
    pastBanner: (date: string) => string;
    noPendingItems: string;
    noCompletedItems: string;
    testReminderButton: string;
    testReminderSending: string;
    testReminderSent: (count: number) => string;
    testReminderNothingPending: string;
    testReminderFailed: string;
    reminderTimeLabel: string;
    reminderTimeSaved: string;
    reminderTimeFailed: string;
  };
  enums: {
    outcome: {
      achieved: string;
      partial: string;
      missed: string;
    };
    status: {
      open: string;
      achieved: string;
      partial: string;
      missed: string;
    };
    bucket: {
      needs: string;
      wants: string;
      savings: string;
    };
    cadence: {
      daily: string;
      weekly: string;
      monthly: string;
      quarterly: string;
    };
    dayOfWeek: {
      0: string;
      1: string;
      2: string;
      3: string;
      4: string;
      5: string;
      6: string;
    };
    domain: {
      finance: string;
      dev: string;
    };
    reasonTag: {
      time: string;
      scope: string;
      motivation: string;
      external: string;
      other: string;
    };
    vocabSource: {
      user: string;
      common: string;
    };
    wordStatus: {
      known: string;
      unknown: string;
      untested: string;
    };
  };
  english: {
    title: string;
    tabOverview: string;
    tabReview: string;
    tabVocab: string;
    progress: string;
    totalPatterns: string;
    mastered: string;
    learning: string;
    notStarted: string;
    replayAudio: string;
    playWord: string;
    newPattern: string;
    noPatterns: string;
    backToOverview: string;
    saveFailed: string;
    searchPlaceholder: string;
    allLevels: string;
    allSources: string;
    allTestResults: string;
    resultCount: (n: number) => string;
    noResults: string;
    prev: string;
    next: string;
    pageOf: (cur: number, total: number) => string;
    deleteWord: string;
    deleteWordConfirm: (word: string) => string;
    addWord: string;
    wordLabel: string;
    meaningLabel: string;
    exampleLabel: string;
    levelLabel: string;
    posLabel: string;
    wordSaved: string;
    duplicateWord: (word: string) => string;
    invalidWord: string;
    roadmap: string;
    roadmapSub: string;
    phaseStreak: (n: number) => string;
    roundWordHeading: (n: number, total: number) => string;
    roundNewWord: string;
    roundContinue: string;
    roundNext: string;
    roundCheck: string;
    roundRetryBadge: string;
    roundBuildPrompt: string;
    roundTapToPlace: string;
    roundSayAloud: string;
    roundCorrect: string;
    roundNotQuite: string;
    roundRetrySave: string;
    roundSaving: string;
    roundExpired: string;
    roundReload: string;
    roundDone: string;
    roundStreakChange: (before: number, after: number) => string;
    roundStreakNow: (n: number) => string;
    roundTotalDays: (n: number) => string;
    roundDoneToday: string;
    overviewStreakLabel: string;
    overviewStart: string;
    overviewResume: string;
    overviewFinished: string;
    calendarPrev: string;
    calendarNext: string;
    calendarStudied: string;
    calendarActive: string;
    calendarShowDay: (date: string) => string;
    dayToday: string;
    dayOn: (date: string) => string;
    dayRoundFinished: string;
    dayRoundStarted: string;
    dayEmpty: string;
    dayEmptyToday: string;
    dayWords: (n: number) => string;
    daySentences: (n: number) => string;
    dayTest: string;
    dayTestLine: (tested: number, known: number) => string;
    dayTestUnknown: (n: number) => string;
    dayRoadmap: string;
    dayMissed: string;
    playSentence: string;
    /** Monday first. */
    weekdaysShort: string[];
    vocabTestKnown: (known: number, total: number) => string;
    vocabTestContinue: string;
    vocabTestStart: string;
    testTitle: string;
    testTested: (tested: number, total: number) => string;
    testEstimate: (known: number, margin: number) => string;
    testEstimateOf: (known: number, margin: number, total: number) => string;
    testInvite: string;
    /** The words outside the Oxford 3000, under the headline numbers. */
    testOthers: (tested: number, total: number, estimate: { known: number; margin: number } | null) => string;
    testFirstSet: string;
    testNextSet: string;
    testRetest: (n: number) => string;
    testNextRetestOn: (date: string) => string;
    testAllDone: string;
    testNothingNow: string;
    testQuestion: (i: number, n: number) => string;
    testDontKnow: string;
    testSetDone: (correct: number, dontKnow: number, wrong: number) => string;
    testUnknownHeading: string;
    testStartFailed: string;
  };
}

export const en: Dictionary = {
  nav: {
    dashboard: "Dashboard",
    finance: "Finance",
    today: "Today",
    goals: "Goals",
    workout: "Workout",
    english: "English",
  },
  common: {
    save: "Save",
    add: "Add",
    delete: "Delete",
    back: "Back",
    optional: "optional",
    cancel: "Cancel",
    options: "Options",
  },
  dashboard: {
    title: "Dashboard",
    thisMonthsBudget: "This Month's Budget",
    viewFinance: "View Finance",
    noBudgetSet: "No budget set for this month.",
    setUpBudget: "Set up your budget",
    thisWeeksProgress: "This Week's Progress",
    weeklyReview: "Weekly Review",
    goalsCard: "Goals",
    habitsCard: "To-dos",
    noGoalsThisWeek: "No goals this week.",
    createOne: "Create one",
    noActiveHabits: "No active to-dos.",
    activeGoals: "Active Goals",
    goalsAchieved: (achieved: number, total: number) =>
      `${achieved} of ${total} goals achieved`,
    checkInsAchieved: (achieved: number, total: number) =>
      `${achieved} of ${total} check-ins achieved`,
    heroPending: (count: number) => `${count}`,
    heroPendingSub: "left to review today",
    heroAllDone: "All done",
    heroAllDoneSub: "Nothing left to review today",
    heroNoItems: "Nothing today",
    heroNoItemsSub: "No goals or to-dos scheduled for today",
    heroGoToToday: "Go to Today",
  },
  finance: {
    title: "Finance",
    monthlyReview: "Monthly Review",
    monthlyBudget: "Monthly Budget",
    monthlyIncome: "Monthly Income",
    needsPercent: "Needs %",
    wantsPercent: "Wants %",
    savingsPercent: "Savings %",
    saveBudget: "Save Budget",
    categories: "Categories",
    categoryName: "Category name",
    noCategoriesYet: "No categories yet.",
    addTransaction: "Add Transaction",
    addCategoriesFirst: "Add categories first to log transactions.",
    amount: "Amount",
    category: "Category",
    selectCategory: "Select category",
    date: "Date",
    note: "Note",
    whatWasThisFor: "What was this for?",
    transactions: (count: number) => `Transactions (${count})`,
    noTransactionsThisMonth: "No transactions this month.",
    of: "of",
    target: "target",
    remaining: "remaining",
    over: "over",
    backToFinance: "Back to Finance",
    scanSlip: "Scan Slip",
    scanSlipDialogTitle: "Scan a transfer slip",
    scanSlipUploadLabel: "Upload a photo of the slip",
    scanSlipSubmit: "Extract",
    scanSlipExtracting: "Reading slip...",
    scanSlipFailed: "Couldn't read the slip clearly. Please fill in the details manually.",
  },
  review: {
    overall: "Overall",
    withinPlan: "Within Plan",
    overBudget: "Over Budget",
    spentVsTarget: "Spent vs Target",
    topCategories: "Top Categories",
    noSpendingData: "No spending data.",
  },
  goals: {
    title: "Goals & To-dos",
    newGoal: "New Goal",
    goalTitle: "Title",
    goalTitlePlaceholder: "What do you want to achieve?",
    domain: "Domain",
    periodStart: "Period Start",
    periodEnd: "Period End",
    createGoal: "Create Goal",
    editGoal: "Edit Goal",
    newHabit: "New To-do",
    habitTitlePlaceholder: "What do you need to do?",
    cadence: "Cadence",
    duration: "Duration",
    durationPlaceholder: "Minutes, e.g. 30",
    durationMinutes: (minutes: number) => `${minutes} min`,
    daysOfWeek: "Days of week",
    everyDay: "Every day",
    weekdays: "Mon–Fri",
    weekends: "Sat–Sun",
    createHabit: "Create To-do",
    editHabit: "Edit To-do",
    goalsCount: (count: number) => `Goals (${count})`,
    habitsCount: (count: number) => `To-dos (${count})`,
    noGoalsYet: "No goals yet.",
    noHabitsYet: "No to-dos yet.",
    active: "Active",
    paused: "Paused",
    backToGoals: "Back to Goals",
    delete: "Delete",
    cancel: "Cancel",
    deleteGoalTitle: "Delete this goal?",
    loadingDeletePreview: "Checking what's linked to this goal...",
    deleteGoalWarning: ({ title, children, habits, reflections }) =>
      `This will permanently delete "${title}"${
        children ? `, ${children} linked goal${children === 1 ? "" : "s"}` : ""
      }${habits ? `, ${habits} to-do${habits === 1 ? "" : "s"}` : ""}${
        reflections ? `, and ${reflections} reflection${reflections === 1 ? "" : "s"}` : ""
      }. This cannot be undone.`,
    willDeleteChildren: "Goals that will also be deleted:",
    deleteHabitTitle: "Delete this to-do?",
    deleteHabitWarning: ({ title, reflections }) =>
      `This will permanently delete "${title}"${
        reflections ? ` and ${reflections} reflection${reflections === 1 ? "" : "s"}` : ""
      }. This cannot be undone.`,
    reflectionHistory: (count: number) => `Reflection History (${count})`,
    noReflectionsYet:
      "No reflections yet. Review this goal on the Today page.",
    linkToGoal: "Link to goal",
    none: "None",
    forGoal: (title: string) => `For: ${title}`,
    relatedItems: "Related",
    linkedHabits: (count: number) => `Linked To-dos (${count})`,
    childGoals: (count: number) => `Child Goals (${count})`,
    noLinkedHabits: "No to-dos linked to this goal.",
    noChildGoals: "No child goals linked to this goal.",
  },
  goalsReview: {
    title: "Weekly Review",
    weekOf: (start: string, end: string) => `Week of ${start} to ${end}`,
    goalsAchievement: "Goals Achievement",
    habitsAchievement: "To-dos Achievement",
    goalsAchieved: (achieved: number, total: number) =>
      `${achieved} of ${total} goals achieved`,
    checkInsAchieved: (achieved: number, total: number) =>
      `${achieved} of ${total} check-ins achieved`,
    reasonsForMisses: (count: number) => `Reasons for Misses (${count})`,
    noMissedReasons: "No missed items with reasons this week.",
  },
  today: {
    title: "Today",
    noItemsToday:
      "No goals or to-dos for today. Create some on the Goals page!",
    habits: "To-dos",
    outcome: "Outcome",
    whyPlaceholder: "Why? (optional but valuable)",
    tag: "Tag",
    toDoTab: (count: number) => `To Do (${count})`,
    completedTab: (count: number) => `Completed (${count})`,
    prevDay: "Previous day",
    nextDay: "Next day",
    backToToday: "Back to today",
    pastBanner: (date: string) => `Logging for a past date: ${date}`,
    noPendingItems: "Nothing left to review — nice work!",
    noCompletedItems: "Nothing completed yet today.",
    testReminderButton: "Send test LINE reminder",
    testReminderSending: "Sending…",
    testReminderSent: (count: number) => `Sent (${count} pending)`,
    testReminderNothingPending: "Nothing pending — no message sent",
    testReminderFailed: "Failed to send",
    reminderTimeLabel: "Daily reminder time",
    reminderTimeSaved: "Saved",
    reminderTimeFailed: "Failed to save",
  },
  enums: {
    outcome: {
      achieved: "Achieved",
      partial: "Partial",
      missed: "Missed",
    },
    status: {
      open: "Open",
      achieved: "Achieved",
      partial: "Partial",
      missed: "Missed",
    },
    bucket: {
      needs: "Needs",
      wants: "Wants",
      savings: "Savings",
    },
    cadence: {
      daily: "Daily",
      weekly: "Weekly",
      monthly: "Monthly",
      quarterly: "Quarterly",
    },
    dayOfWeek: {
      0: "Sun",
      1: "Mon",
      2: "Tue",
      3: "Wed",
      4: "Thu",
      5: "Fri",
      6: "Sat",
    },
    domain: {
      finance: "Finance",
      dev: "Self-Development",
    },
    reasonTag: {
      time: "Time",
      scope: "Scope",
      motivation: "Motivation",
      external: "External",
      other: "Other",
    },
    vocabSource: {
      user: "My words",
      common: "Common",
    },
    wordStatus: {
      known: "Known",
      unknown: "Not known yet",
      untested: "Not tested",
    },
  },
  english: {
    title: "English",
    tabOverview: "Overview",
    tabReview: "Review",
    tabVocab: "Vocabulary",
    progress: "Progress",
    totalPatterns: "Total patterns",
    mastered: "Mastered",
    learning: "Learning",
    notStarted: "Not started",
    replayAudio: "Play again",
    playWord: "Hear the word",
    newPattern: "New pattern",
    noPatterns: "No sentence patterns yet",
    backToOverview: "Back to overview",
    saveFailed: "Couldn't save that answer, please try again.",
    searchPlaceholder: "Search words...",
    allLevels: "All levels",
    allSources: "All sources",
    allTestResults: "All test results",
    resultCount: (n: number) => `${n.toLocaleString("en-US")} words`,
    noResults: "No words match these filters.",
    prev: "Previous",
    next: "Next",
    pageOf: (cur: number, total: number) => `Page ${cur} of ${total}`,
    deleteWord: "Delete",
    deleteWordConfirm: (word: string) => `Delete "${word}"? This cannot be undone.`,
    addWord: "Add word",
    wordLabel: "Word",
    meaningLabel: "Meaning (Thai)",
    exampleLabel: "Example sentence",
    levelLabel: "Level",
    posLabel: "Part of speech (optional)",
    wordSaved: "Word saved",
    duplicateWord: (word: string) => `"${word}" is already in your vocabulary.`,
    invalidWord: "Please fill in the word, meaning, and example.",
    roadmap: "Learning Roadmap",
    roadmapSub: "Six phases to build real communication skills",
    phaseStreak: (n: number) => `${n} day streak`,
    roundWordHeading: (n: number, total: number) => `Word ${n}/${total}`,
    roundNewWord: "New word",
    roundContinue: "Continue",
    roundNext: "Next",
    roundCheck: "Check",
    roundRetryBadge: "One more time",
    roundBuildPrompt: "Put the words in order to say this",
    roundTapToPlace: "Tap the words below, one at a time",
    roundSayAloud: "Now say it out loud",
    roundCorrect: "Correct!",
    roundNotQuite: "Not quite. Here's the right sentence",
    roundRetrySave: "Try again",
    roundSaving: "Saving...",
    roundExpired: "This round has expired. Reload to start today's round.",
    roundReload: "Reload",
    roundDone: "Done for today",
    roundStreakChange: (before: number, after: number) => `Streak ${before} → ${after}`,
    roundStreakNow: (n: number) => `${n}-day streak`,
    roundTotalDays: (n: number) => `${n} days completed in total`,
    roundDoneToday: "You're done for today. See you tomorrow!",
    overviewStreakLabel: "day streak",
    overviewStart: "Start today's round",
    overviewResume: "Continue today's round",
    overviewFinished: "Done for today",
    calendarPrev: "Previous month",
    calendarNext: "Next month",
    calendarStudied: "completed",
    calendarActive: "practised, round not finished",
    calendarShowDay: (date) => `Show practice on ${date}`,
    dayToday: "Today's practice",
    dayOn: (date) => `Practice on ${date}`,
    dayRoundFinished: "Daily round finished",
    dayRoundStarted: "Daily round not finished yet",
    dayEmpty: "No practice on this day.",
    dayEmptyToday: "Nothing practised yet today.",
    dayWords: (n) => `Words (${n})`,
    daySentences: (n) => `Sentences (${n})`,
    dayTest: "Vocabulary test",
    dayTestLine: (tested, known) => `Tested ${tested} words · knew ${known}`,
    dayTestUnknown: (n) => `Words to learn (${n})`,
    dayRoadmap: "Roadmap",
    dayMissed: "Missed",
    playSentence: "Hear the sentence",
    weekdaysShort: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    vocabTestKnown: (known: number, total: number) =>
      `About ${known.toLocaleString("en-US")} / ${total.toLocaleString("en-US")} Oxford words known`,
    vocabTestContinue: "Keep testing",
    vocabTestStart: "Test how many words you know",
    testTitle: "Vocabulary test",
    testTested: (tested: number, total: number) =>
      `Tested ${tested.toLocaleString("en-US")} / ${total.toLocaleString("en-US")} Oxford words`,
    testEstimate: (known: number, margin: number) =>
      `About ${known.toLocaleString("en-US")} ± ${margin.toLocaleString("en-US")} words known`,
    testEstimateOf: (known: number, margin: number, total: number) =>
      `About ${known.toLocaleString("en-US")} ± ${margin.toLocaleString("en-US")} of ${total.toLocaleString("en-US")} Oxford words known`,
    testInvite: "Test at least 50 Oxford words to see roughly how many you know.",
    testOthers: (tested: number, total: number, estimate: { known: number; margin: number } | null) =>
      `Other words: tested ${tested.toLocaleString("en-US")} / ${total.toLocaleString("en-US")}` +
      (estimate
        ? ` · about ${estimate.known.toLocaleString("en-US")} ± ${estimate.margin.toLocaleString("en-US")} known`
        : ""),
    testFirstSet: "Start the first set",
    testNextSet: "Next set",
    testRetest: (n: number) => `Retest words you didn't know · ${n}`,
    testNextRetestOn: (date: string) => `Words you didn't know can be retested from ${date}.`,
    testAllDone: "Every word has been tested.",
    testNothingNow: "There is nothing to test right now.",
    testQuestion: (i: number, n: number) => `Question ${i}/${n}`,
    testDontKnow: "Don't know",
    testSetDone: (correct: number, dontKnow: number, wrong: number) =>
      `Set done · ${correct} right · ${dontKnow} don't know · ${wrong} wrong`,
    testUnknownHeading: "Words you didn't know in this set",
    testStartFailed: "Couldn't start the set, please try again.",
  },
};

export const th: Dictionary = {
  nav: {
    dashboard: "แดชบอร์ด",
    finance: "การเงิน",
    today: "วันนี้",
    goals: "เป้าหมาย",
    workout: "ออกกำลังกาย",
    english: "ภาษาอังกฤษ",
  },
  common: {
    save: "บันทึก",
    add: "เพิ่ม",
    delete: "ลบ",
    back: "กลับ",
    optional: "ไม่บังคับ",
    cancel: "ยกเลิก",
    options: "ตัวเลือก",
  },
  dashboard: {
    title: "แดชบอร์ด",
    thisMonthsBudget: "งบประมาณเดือนนี้",
    viewFinance: "ดูการเงิน",
    noBudgetSet: "ยังไม่ได้ตั้งงบประมาณเดือนนี้",
    setUpBudget: "ตั้งค่างบประมาณ",
    thisWeeksProgress: "ความคืบหน้าสัปดาห์นี้",
    weeklyReview: "รีวิวรายสัปดาห์",
    goalsCard: "เป้าหมาย",
    habitsCard: "สิ่งที่ต้องทำ",
    noGoalsThisWeek: "ไม่มีเป้าหมายในสัปดาห์นี้",
    createOne: "สร้างเป้าหมาย",
    noActiveHabits: "ไม่มีสิ่งที่ต้องทำที่ใช้งานอยู่",
    activeGoals: "เป้าหมายที่กำลังดำเนินการ",
    goalsAchieved: (achieved: number, total: number) =>
      `สำเร็จ ${achieved} จาก ${total} เป้าหมาย`,
    checkInsAchieved: (achieved: number, total: number) =>
      `สำเร็จ ${achieved} จาก ${total} ครั้ง`,
    heroPending: (count: number) => `${count}`,
    heroPendingSub: "รายการรอรีวิววันนี้",
    heroAllDone: "ทำครบแล้ว",
    heroAllDoneSub: "ไม่มีอะไรต้องรีวิวแล้ววันนี้",
    heroNoItems: "วันนี้ว่าง",
    heroNoItemsSub: "ไม่มีเป้าหมายหรือสิ่งที่ต้องทำสำหรับวันนี้",
    heroGoToToday: "ไปหน้าวันนี้",
  },
  finance: {
    title: "การเงิน",
    monthlyReview: "รีวิวรายเดือน",
    monthlyBudget: "งบประมาณรายเดือน",
    monthlyIncome: "รายได้ต่อเดือน",
    needsPercent: "จำเป็น %",
    wantsPercent: "อยากได้ %",
    savingsPercent: "เงินออม %",
    saveBudget: "บันทึกงบประมาณ",
    categories: "หมวดหมู่",
    categoryName: "ชื่อหมวดหมู่",
    noCategoriesYet: "ยังไม่มีหมวดหมู่",
    addTransaction: "เพิ่มรายการ",
    addCategoriesFirst: "เพิ่มหมวดหมู่ก่อนเพื่อบันทึกรายการ",
    amount: "จำนวนเงิน",
    category: "หมวดหมู่",
    selectCategory: "เลือกหมวดหมู่",
    date: "วันที่",
    note: "บันทึกเพิ่มเติม",
    whatWasThisFor: "รายการนี้คืออะไร?",
    transactions: (count: number) => `รายการ (${count})`,
    noTransactionsThisMonth: "ไม่มีรายการในเดือนนี้",
    of: "จาก",
    target: "เป้าหมาย",
    remaining: "คงเหลือ",
    over: "เกิน",
    backToFinance: "กลับไปการเงิน",
    scanSlip: "สแกนสลิป",
    scanSlipDialogTitle: "สแกนสลิปโอนเงิน",
    scanSlipUploadLabel: "อัปโหลดรูปสลิป",
    scanSlipSubmit: "อ่านข้อมูล",
    scanSlipExtracting: "กำลังอ่านสลิป...",
    scanSlipFailed: "ไม่สามารถอ่านสลิปได้ชัดเจน กรุณากรอกรายละเอียดด้วยตนเอง",
  },
  review: {
    overall: "ภาพรวม",
    withinPlan: "อยู่ในแผน",
    overBudget: "เกินงบ",
    spentVsTarget: "ใช้จ่ายเทียบเป้าหมาย",
    topCategories: "หมวดหมู่ที่ใช้จ่ายสูงสุด",
    noSpendingData: "ไม่มีข้อมูลการใช้จ่าย",
  },
  goals: {
    title: "เป้าหมายและสิ่งที่ต้องทำ",
    newGoal: "เป้าหมายใหม่",
    goalTitle: "ชื่อเป้าหมาย",
    goalTitlePlaceholder: "คุณอยากบรรลุอะไร?",
    domain: "ด้าน",
    periodStart: "เริ่มต้นช่วงเวลา",
    periodEnd: "สิ้นสุดช่วงเวลา",
    createGoal: "สร้างเป้าหมาย",
    editGoal: "แก้ไขเป้าหมาย",
    newHabit: "สิ่งที่ต้องทำใหม่",
    habitTitlePlaceholder: "อยากสร้างสิ่งที่ต้องทำอะไร?",
    cadence: "ความถี่",
    duration: "ระยะเวลา",
    durationPlaceholder: "จำนวนนาที เช่น 30",
    durationMinutes: (minutes: number) => `${minutes} นาที`,
    daysOfWeek: "วันในสัปดาห์",
    everyDay: "ทุกวัน",
    weekdays: "จ.-ศ.",
    weekends: "ส.-อา.",
    createHabit: "สร้างสิ่งที่ต้องทำ",
    editHabit: "แก้ไขสิ่งที่ต้องทำ",
    goalsCount: (count: number) => `เป้าหมาย (${count})`,
    habitsCount: (count: number) => `สิ่งที่ต้องทำ (${count})`,
    noGoalsYet: "ยังไม่มีเป้าหมาย",
    noHabitsYet: "ยังไม่มีสิ่งที่ต้องทำ",
    active: "ใช้งานอยู่",
    paused: "หยุดชั่วคราว",
    backToGoals: "กลับไปเป้าหมาย",
    delete: "ลบ",
    cancel: "ยกเลิก",
    deleteGoalTitle: "ลบเป้าหมายนี้?",
    loadingDeletePreview: "กำลังตรวจสอบข้อมูลที่ผูกกับเป้าหมายนี้...",
    deleteGoalWarning: ({ title, children, habits, reflections }) =>
      `การลบนี้จะลบ "${title}"${children ? `, เป้าหมายย่อย ${children} รายการ` : ""}${
        habits ? `, สิ่งที่ต้องทำ ${habits} รายการ` : ""
      }${
        reflections ? ` และการรีวิว ${reflections} รายการ` : ""
      } อย่างถาวร ไม่สามารถกู้คืนได้`,
    willDeleteChildren: "เป้าหมายย่อยที่จะถูกลบไปด้วย:",
    deleteHabitTitle: "ลบสิ่งที่ต้องทำนี้?",
    deleteHabitWarning: ({ title, reflections }) =>
      `การลบนี้จะลบ "${title}"${
        reflections ? ` และการรีวิว ${reflections} รายการ` : ""
      } อย่างถาวร ไม่สามารถกู้คืนได้`,
    reflectionHistory: (count: number) => `ประวัติการรีวิว (${count})`,
    noReflectionsYet: "ยังไม่มีการรีวิว ไปรีวิวเป้าหมายนี้ที่หน้าวันนี้",
    linkToGoal: "ผูกกับเป้าหมาย",
    none: "ไม่ผูก",
    forGoal: (title: string) => `เพื่อ: ${title}`,
    relatedItems: "ที่เกี่ยวข้อง",
    linkedHabits: (count: number) => `สิ่งที่ต้องทำที่ผูกไว้ (${count})`,
    childGoals: (count: number) => `เป้าหมายย่อย (${count})`,
    noLinkedHabits: "ยังไม่มีสิ่งที่ต้องทำที่ผูกกับเป้าหมายนี้",
    noChildGoals: "ยังไม่มีเป้าหมายย่อยที่ผูกกับเป้าหมายนี้",
  },
  goalsReview: {
    title: "รีวิวรายสัปดาห์",
    weekOf: (start: string, end: string) => `สัปดาห์ ${start} ถึง ${end}`,
    goalsAchievement: "ความสำเร็จของเป้าหมาย",
    habitsAchievement: "ความสำเร็จของสิ่งที่ต้องทำ",
    goalsAchieved: (achieved: number, total: number) =>
      `สำเร็จ ${achieved} จาก ${total} เป้าหมาย`,
    checkInsAchieved: (achieved: number, total: number) =>
      `สำเร็จ ${achieved} จาก ${total} ครั้ง`,
    reasonsForMisses: (count: number) => `เหตุผลที่พลาด (${count})`,
    noMissedReasons: "ไม่มีรายการที่พลาดพร้อมเหตุผลในสัปดาห์นี้",
  },
  today: {
    title: "วันนี้",
    noItemsToday: "ไม่มีเป้าหมายหรือสิ่งที่ต้องทำสำหรับวันนี้ ไปสร้างที่หน้าเป้าหมายได้เลย!",
    habits: "สิ่งที่ต้องทำ",
    outcome: "ผลลัพธ์",
    whyPlaceholder: "ทำไม? (ไม่บังคับแต่มีประโยชน์มาก)",
    tag: "แท็ก",
    toDoTab: (count: number) => `ต้องทำ (${count})`,
    completedTab: (count: number) => `ทำแล้ว (${count})`,
    prevDay: "วันก่อนหน้า",
    nextDay: "วันถัดไป",
    backToToday: "กลับมาวันนี้",
    pastBanner: (date: string) => `กำลังบันทึกย้อนหลังของวันที่ ${date}`,
    noPendingItems: "ไม่มีอะไรต้องรีวิวแล้ว เก่งมาก!",
    noCompletedItems: "วันนี้ยังไม่มีรายการที่ทำสำเร็จ",
    testReminderButton: "ทดสอบส่งแจ้งเตือน LINE",
    testReminderSending: "กำลังส่ง...",
    testReminderSent: (count: number) => `ส่งแล้ว (${count} รายการค้าง)`,
    testReminderNothingPending: "ไม่มีรายการค้าง เลยไม่ได้ส่ง",
    testReminderFailed: "ส่งไม่สำเร็จ",
    reminderTimeLabel: "เวลาแจ้งเตือนประจำวัน",
    reminderTimeSaved: "บันทึกแล้ว",
    reminderTimeFailed: "บันทึกไม่สำเร็จ",
  },
  enums: {
    outcome: {
      achieved: "สำเร็จ",
      partial: "สำเร็จบางส่วน",
      missed: "พลาด",
    },
    status: {
      open: "เปิดอยู่",
      achieved: "สำเร็จ",
      partial: "สำเร็จบางส่วน",
      missed: "พลาด",
    },
    bucket: {
      needs: "จำเป็น",
      wants: "อยากได้",
      savings: "เงินออม",
    },
    cadence: {
      daily: "ทุกวัน",
      weekly: "ทุกสัปดาห์",
      monthly: "ทุกเดือน",
      quarterly: "ทุกไตรมาส",
    },
    dayOfWeek: {
      0: "อา.",
      1: "จ.",
      2: "อ.",
      3: "พ.",
      4: "พฤ.",
      5: "ศ.",
      6: "ส.",
    },
    domain: {
      finance: "การเงิน",
      dev: "พัฒนาตนเอง",
    },
    reasonTag: {
      time: "เวลา",
      scope: "ขอบเขต",
      motivation: "แรงจูงใจ",
      external: "ปัจจัยภายนอก",
      other: "อื่นๆ",
    },
    vocabSource: {
      user: "คำของฉัน",
      common: "คำทั่วไป",
    },
    wordStatus: {
      known: "รู้แล้ว",
      unknown: "ยังไม่รู้",
      untested: "ยังไม่ได้ทดสอบ",
    },
  },
  english: {
    title: "ภาษาอังกฤษ",
    tabOverview: "ภาพรวม",
    tabReview: "ทบทวน",
    tabVocab: "คลังคำศัพท์",
    progress: "ความคืบหน้า",
    totalPatterns: "โครงทั้งหมด",
    mastered: "จำได้แล้ว",
    learning: "กำลังเรียนรู้",
    notStarted: "ยังไม่เริ่ม",
    replayAudio: "ฟังอีกครั้ง",
    playWord: "ฟังเสียงคำนี้",
    newPattern: "โครงใหม่",
    noPatterns: "ยังไม่มีโครงประโยค",
    backToOverview: "กลับไปหน้าภาพรวม",
    saveFailed: "บันทึกคำตอบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
    searchPlaceholder: "ค้นหาคำศัพท์...",
    allLevels: "ทุกระดับ",
    allSources: "ทุกแหล่งที่มา",
    allTestResults: "ทุกผลทดสอบ",
    resultCount: (n: number) => `${n.toLocaleString("en-US")} คำ`,
    noResults: "ไม่พบคำศัพท์ที่ตรงกับตัวกรองนี้",
    prev: "ก่อนหน้า",
    next: "ถัดไป",
    pageOf: (cur: number, total: number) => `หน้า ${cur} จาก ${total}`,
    deleteWord: "ลบ",
    deleteWordConfirm: (word: string) => `ลบคำว่า "${word}" ใช่ไหม? ไม่สามารถกู้คืนได้`,
    addWord: "เพิ่มคำศัพท์",
    wordLabel: "คำศัพท์",
    meaningLabel: "ความหมาย (ภาษาไทย)",
    exampleLabel: "ตัวอย่างประโยค",
    levelLabel: "ระดับ",
    posLabel: "ชนิดของคำ (ไม่บังคับ)",
    wordSaved: "บันทึกคำศัพท์แล้ว",
    duplicateWord: (word: string) => `"${word}" มีอยู่ในคลังคำศัพท์ของคุณแล้ว`,
    invalidWord: "กรุณากรอกคำศัพท์ ความหมาย และตัวอย่างประโยคให้ครบ",
    roadmap: "แผนการฝึกภาษาอังกฤษ",
    roadmapSub: "6 เฟส เพื่อสร้างทักษะการสื่อสารที่ใช้ได้จริง",
    phaseStreak: (n: number) => `ทำต่อเนื่อง ${n} วัน`,
    roundWordHeading: (n: number, total: number) => `คำศัพท์ ${n}/${total}`,
    roundNewWord: "คำใหม่",
    roundContinue: "ไปต่อ",
    roundNext: "ต่อไป",
    roundCheck: "ตรวจ",
    roundRetryBadge: "ลองอีกรอบ",
    roundBuildPrompt: "เรียงคำให้เป็นประโยคนี้",
    roundTapToPlace: "แตะคำด้านล่างเพื่อวางทีละคำ",
    roundSayAloud: "ลองพูดตามดูนะ",
    roundCorrect: "ถูกต้อง!",
    roundNotQuite: "ยังไม่ถูก ดูประโยคที่ถูกก่อนนะ",
    roundRetrySave: "ลองอีกครั้ง",
    roundSaving: "กำลังบันทึก...",
    roundExpired: "รอบนี้หมดเวลาแล้ว โหลดหน้าใหม่เพื่อเริ่มรอบของวันนี้",
    roundReload: "โหลดหน้าใหม่",
    roundDone: "เรียนจบวันนี้แล้ว",
    roundStreakChange: (before: number, after: number) => `วันต่อเนื่อง ${before} → ${after}`,
    roundStreakNow: (n: number) => `${n} วันต่อเนื่อง`,
    roundTotalDays: (n: number) => `เรียนจบทั้งหมด ${n} วัน`,
    roundDoneToday: "วันนี้เรียนจบแล้ว พรุ่งนี้กลับมาเล่นต่อนะ",
    overviewStreakLabel: "วันต่อเนื่อง",
    overviewStart: "เริ่มรอบวันนี้",
    overviewResume: "เล่นต่อ",
    overviewFinished: "วันนี้เรียนจบแล้ว",
    calendarPrev: "เดือนก่อน",
    calendarNext: "เดือนถัดไป",
    calendarStudied: "เรียนจบ",
    calendarActive: "มีการฝึก แต่รอบยังไม่จบ",
    calendarShowDay: (date) => `ดูสิ่งที่ฝึกวันที่ ${date}`,
    dayToday: "วันนี้ฝึกอะไรไปบ้าง",
    dayOn: (date) => `สิ่งที่ฝึกเมื่อ${date}`,
    dayRoundFinished: "เล่นรอบรายวันจบแล้ว",
    dayRoundStarted: "รอบรายวันยังไม่จบ",
    dayEmpty: "วันนี้ไม่มีการฝึก",
    dayEmptyToday: "วันนี้ยังไม่ได้ฝึก",
    dayWords: (n) => `คำศัพท์ (${n})`,
    daySentences: (n) => `ประโยค (${n})`,
    dayTest: "แบบทดสอบคำศัพท์",
    dayTestLine: (tested, known) => `ทดสอบ ${tested} คำ · รู้ ${known} คำ`,
    dayTestUnknown: (n) => `คำที่ยังไม่รู้ (${n})`,
    dayRoadmap: "Roadmap",
    dayMissed: "ตอบผิด",
    playSentence: "ฟังประโยคนี้",
    weekdaysShort: ["จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"],
    vocabTestKnown: (known: number, total: number) =>
      `รู้คำ Oxford แล้วประมาณ ${known.toLocaleString("en-US")} / ${total.toLocaleString("en-US")} คำ`,
    vocabTestContinue: "ทดสอบต่อ",
    vocabTestStart: "ทดสอบว่ารู้กี่คำ",
    testTitle: "ทดสอบคลังคำ",
    testTested: (tested: number, total: number) =>
      `ทดสอบคำ Oxford แล้ว ${tested.toLocaleString("en-US")} / ${total.toLocaleString("en-US")} คำ`,
    testEstimate: (known: number, margin: number) =>
      `รู้แล้วประมาณ ${known.toLocaleString("en-US")} ± ${margin.toLocaleString("en-US")} คำ`,
    testEstimateOf: (known: number, margin: number, total: number) =>
      `รู้คำ Oxford แล้วประมาณ ${known.toLocaleString("en-US")} ± ${margin.toLocaleString("en-US")} จาก ${total.toLocaleString("en-US")} คำ`,
    testInvite: "ทดสอบคำ Oxford อย่างน้อย 50 คำ แล้วจะเห็นว่ารู้ประมาณกี่คำ",
    testOthers: (tested: number, total: number, estimate: { known: number; margin: number } | null) =>
      `คำอื่นนอก Oxford: ทดสอบแล้ว ${tested.toLocaleString("en-US")} / ${total.toLocaleString("en-US")} คำ` +
      (estimate
        ? ` · รู้ประมาณ ${estimate.known.toLocaleString("en-US")} ± ${estimate.margin.toLocaleString("en-US")} คำ`
        : ""),
    testFirstSet: "เริ่มชุดแรก",
    testNextSet: "ทำชุดต่อไป",
    testRetest: (n: number) => `ทดสอบซ้ำคำที่ยังไม่รู้ · ${n} คำ`,
    testNextRetestOn: (date: string) => `คำที่ยังไม่รู้ทดสอบซ้ำได้ตั้งแต่ ${date}`,
    testAllDone: "ทดสอบครบทุกคำแล้ว",
    testNothingNow: "ตอนนี้ยังไม่มีคำให้ทดสอบ",
    testQuestion: (i: number, n: number) => `ข้อ ${i}/${n}`,
    testDontKnow: "ไม่รู้",
    testSetDone: (correct: number, dontKnow: number, wrong: number) =>
      `จบชุดแล้ว · ถูก ${correct} · ไม่รู้ ${dontKnow} · ผิด ${wrong}`,
    testUnknownHeading: "คำที่ยังไม่รู้ในชุดนี้",
    testStartFailed: "เริ่มชุดไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
  },
};
