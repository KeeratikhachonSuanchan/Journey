export interface Dictionary {
  nav: {
    dashboard: string;
    finance: string;
    today: string;
    goals: string;
    workout: string;
    english: string;
    /** Names short enough for the phone's bottom bar. */
    short: Record<"dashboard" | "finance" | "today" | "goals" | "workout" | "english", string>;
    main: string;
    switchLanguage: string;
    toLight: string;
    toDark: string;
  };
  common: {
    save: string;
    add: string;
    edit: string;
    delete: string;
    back: string;
    optional: string;
    cancel: string;
    close: string;
    options: string;
    optionsFor: (title: string) => string;
    pickDate: string;
    clearDate: string;
    prevMonth: string;
    nextMonth: string;
    loading: string;
    outOf: (n: number, total: number) => string;
  };
  dashboard: {
    title: string;
    todayCard: string;
    /** To-dos of today without a result yet. */
    todayLeft: (left: number, total: number) => string;
    todayMore: (n: number) => string;
    todayLogged: string;
    todayNone: string;
    checkInsAchieved: string;
    goalsCard: string;
    goalsAchieved: string;
    noGoalsThisWeek: string;
    createGoal: string;
    weeklyReview: string;
    budgetCard: string;
    noBudgetSet: string;
    setUpBudget: string;
  };
  finance: {
    title: string;
    monthlyReview: string;
    monthBudget: string;
    spentOf: (spent: string, target: string) => string;
    left: (money: string) => string;
    overBy: (money: string) => string;
    noBudget: string;
    budgetSettings: string;
    monthlyIncome: string;
    split: string;
    /** Shown when the three shares don't add up to 100. */
    splitTotal: (total: number) => string;
    saveBudget: string;
    budgetSaved: string;
    categories: string;
    categoryName: string;
    categoryNamePlaceholder: string;
    bucket: string;
    addCategory: string;
    noCategoriesYet: string;
    deleteCategory: (name: string) => string;
    deleteCategoryConfirm: (name: string) => string;
    categoryInUse: (name: string) => string;
    addTransaction: string;
    addCategoriesFirst: string;
    amount: string;
    category: string;
    date: string;
    note: string;
    notePlaceholder: string;
    added: (money: string, category: string) => string;
    saveFailed: string;
    transactions: (count: number) => string;
    noTransactionsThisMonth: string;
    deleteTransaction: (what: string) => string;
    deleteTransactionConfirm: (what: string) => string;
    scanSlip: string;
    scanSlipDialogTitle: string;
    scanSlipUploadLabel: string;
    scanSlipSubmit: string;
    scanSlipExtracting: string;
    scanSlipFailed: string;
  };
  review: {
    withinPlan: string;
    overBudget: string;
    totalSpent: string;
    ofPlan: (target: string) => string;
    topCategories: string;
    noSpendingData: string;
  };
  goals: {
    title: string;
    addGoal: string;
    editGoal: string;
    addHabit: string;
    editHabit: string;
    goalTitle: string;
    goalTitlePlaceholder: string;
    habitTitle: string;
    habitTitlePlaceholder: string;
    domain: string;
    periodStart: string;
    periodEnd: string;
    endsBeforeStart: string;
    periodFrom: (date: string) => string;
    periodUntil: (date: string) => string;
    cadence: string;
    duration: string;
    durationPlaceholder: string;
    durationMinutes: (minutes: number) => string;
    daysOfWeek: string;
    everyDay: string;
    weekdays: string;
    weekends: string;
    linkToGoal: string;
    none: string;
    forGoal: (title: string) => string;
    goalsCount: (count: number) => string;
    habitsCount: (count: number) => string;
    noGoalsYet: string;
    noHabitsYet: string;
    paused: string;
    pause: string;
    resume: string;
    /** Opens the form that records how a goal went. */
    review: string;
    reviewOf: (title: string) => string;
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
    /** Also when what goes with it could not be looked up. */
    deleteFailed: string;
    saveFailed: string;
    reflectionHistory: (count: number) => string;
    noReflectionsYet: string;
    linkedHabits: (count: number) => string;
    childGoals: (count: number) => string;
  };
  goalsReview: {
    title: string;
    goals: string;
    checkIns: string;
    result: string;
    nothingYet: string;
    reasonsForMisses: (count: number) => string;
    noMissedReasons: string;
  };
  today: {
    title: string;
    /** The title of the same page on an earlier day. */
    pastTitle: string;
    pickDay: string;
    prevDay: string;
    nextDay: string;
    backToToday: string;
    noItemsToday: string;
    addTodo: string;
    left: (n: number) => string;
    allLogged: string;
    logged: (n: number) => string;
    undo: string;
    undoOf: (title: string) => string;
    /** Read out when a result is chosen: the to-do, then its result. */
    loggedAs: (title: string, outcome: string) => string;
    saveFailed: string;
    outcome: string;
    tag: string;
    why: string;
    whyPlaceholder: string;
    reminder: string;
    reminderAt: (time: string) => string;
    reminderOff: string;
    reminderTimeLabel: string;
    reminderTimeSaved: string;
    reminderTimeFailed: string;
    testReminderButton: string;
    testReminderSending: string;
    testReminderSent: (count: number) => string;
    testReminderNothingPending: string;
    testReminderFailed: string;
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
    tabVocab: string;
    tabTest: string;

    progress: string;
    patterns: string;
    patternsStarted: (started: number, total: number) => string;
    mastered: string;
    learning: string;
    notStarted: string;
    oxfordWords: string;
    aboutKnown: (known: number, total: number) => string;
    testedOf: (tested: number, total: number) => string;

    listen: string;
    replayAudio: string;
    playWord: string;
    playSentence: string;
    noPatterns: string;
    backToOverview: string;
    saveFailed: string;

    searchPlaceholder: string;
    /** Every word, whatever its test result. */
    allWords: string;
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
    sourceLabel: string;
    posLabel: string;
    wordSaved: string;
    duplicateWord: (word: string) => string;
    invalidWord: string;

    roadmap: string;
    roadmapSub: string;
    phaseStreak: (n: number) => string;

    /** The way out of a practice screen, and how far along it is. */
    focusClose: string;
    focusProgress: (done: number, total: number) => string;
    newPattern: string;
    roundWordPrompt: string;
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
    /** A sentence with words in the wrong place, and one that only lacks some. */
    roundMisplaced: string;
    roundMissing: string;
    roundRetrySave: string;
    roundSaving: string;
    roundExpired: string;
    roundReload: string;
    roundDone: string;
    roundDoneToday: string;
    roundTotalDays: (n: number) => string;
    roundNoMiss: string;
    roundMissedHeading: (n: number) => string;

    overviewStreakLabel: string;
    overviewStart: string;
    overviewResume: string;
    overviewFinished: string;
    overviewSeeResult: string;

    calendarTitle: string;
    calendarPrev: string;
    calendarNext: string;
    calendarStudied: string;
    calendarActive: string;
    calendarShowDay: (date: string) => string;
    /** Monday first. */
    weekdaysShort: string[];

    dayToday: string;
    dayOn: (date: string) => string;
    dayRoundStarted: string;
    dayEmpty: string;
    dayEmptyToday: string;
    dayWords: (n: number) => string;
    daySentences: (n: number) => string;
    dayTest: (n: number) => string;
    dayTestLine: (tested: number, known: number) => string;
    dayTestUnknown: (n: number) => string;
    dayMissed: string;

    vocabTestContinue: string;
    vocabTestStart: string;
    testAbout: string;
    testKnownLabel: string;
    testTestedLabel: string;
    ofWords: (n: number, total: number) => string;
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
    testDontKnow: string;
    testSetDone: (correct: number, total: number) => string;
    testSetTally: (dontKnow: number, wrong: number) => string;
    testUnknownHeading: (n: number) => string;
    testLeave: string;
    testStartFailed: string;
  };
}

/** 2977 as "2,977", in both languages. */
const count = (n: number) => n.toLocaleString("en-US");

export const en: Dictionary = {
  nav: {
    dashboard: "Dashboard",
    finance: "Finance",
    today: "Today",
    goals: "Goals",
    workout: "Workout",
    english: "English",
    short: {
      dashboard: "Dashboard",
      finance: "Finance",
      today: "Today",
      goals: "Goals",
      workout: "Workout",
      english: "English",
    },
    main: "Main menu",
    switchLanguage: "เปลี่ยนเป็นภาษาไทย",
    toLight: "Switch to light mode",
    toDark: "Switch to dark mode",
  },
  common: {
    save: "Save",
    add: "Add",
    edit: "Edit",
    delete: "Delete",
    back: "Back",
    optional: "optional",
    cancel: "Cancel",
    close: "Close",
    options: "Options",
    optionsFor: (title) => `Options: ${title}`,
    pickDate: "Choose a date",
    clearDate: "Clear date",
    prevMonth: "Previous month",
    nextMonth: "Next month",
    loading: "Loading",
    outOf: (n, total) => `${n} of ${total}`,
  },
  dashboard: {
    title: "Dashboard",
    todayCard: "To-dos today",
    todayLeft: (left, total) => `${left} of ${total} left`,
    todayMore: (n) => `and ${n} more`,
    todayLogged: "Everything is logged for today",
    todayNone: "Nothing to do today",
    checkInsAchieved: "Achieved this week",
    goalsCard: "Goals this week",
    goalsAchieved: "Achieved",
    noGoalsThisWeek: "No goals for this week yet",
    createGoal: "Add a goal",
    weeklyReview: "Weekly review",
    budgetCard: "This month's budget",
    noBudgetSet: "No budget set for this month",
    setUpBudget: "Set a budget",
  },
  finance: {
    title: "Finance",
    monthlyReview: "Monthly review",
    monthBudget: "This month's budget",
    spentOf: (spent, target) => `${spent} of ${target}`,
    left: (money) => `${money} left`,
    overBy: (money) => `${money} over`,
    noBudget: "No budget for this month yet. Enter your income and it is split into the three groups.",
    budgetSettings: "Income and split",
    monthlyIncome: "Income this month",
    split: "Split between (%)",
    splitTotal: (total) => `These add up to ${total}%, not 100%`,
    saveBudget: "Save budget",
    budgetSaved: "Saved",
    categories: "Categories",
    categoryName: "Name",
    categoryNamePlaceholder: "e.g. Transport",
    bucket: "Group",
    addCategory: "Add category",
    noCategoriesYet: "No categories yet",
    deleteCategory: (name) => `Delete category ${name}`,
    deleteCategoryConfirm: (name) => `Delete the category "${name}"?`,
    categoryInUse: (name) => `"${name}" is used by some transactions, so it can't be deleted.`,
    addTransaction: "Add transaction",
    addCategoriesFirst: "Add a category first, then you can log what you spend.",
    amount: "Amount (baht)",
    category: "Category",
    date: "Date",
    note: "Note",
    notePlaceholder: "What was it for?",
    added: (money, category) => `Added ${money} to ${category}`,
    saveFailed: "Not saved. Check your connection and try again.",
    transactions: (count) => `This month (${count})`,
    noTransactionsThisMonth: "Nothing logged this month",
    deleteTransaction: (what) => `Delete ${what}`,
    deleteTransactionConfirm: (what) => `Delete ${what}?`,
    scanSlip: "Scan slip",
    scanSlipDialogTitle: "Scan a transfer slip",
    scanSlipUploadLabel: "Photo of the slip",
    scanSlipSubmit: "Read slip",
    scanSlipExtracting: "Reading slip…",
    scanSlipFailed: "Couldn't read this slip. Fill in the details yourself.",
  },
  review: {
    withinPlan: "Within plan",
    overBudget: "Over budget",
    totalSpent: "Spent this month",
    ofPlan: (target) => `of ${target} planned`,
    topCategories: "Top categories",
    noSpendingData: "Nothing logged this month",
  },
  goals: {
    title: "Goals",
    addGoal: "Add goal",
    editGoal: "Edit goal",
    addHabit: "Add to-do",
    editHabit: "Edit to-do",
    goalTitle: "Goal",
    goalTitlePlaceholder: "What do you want to achieve?",
    habitTitle: "To-do",
    habitTitlePlaceholder: "e.g. Read 10 pages",
    domain: "Area",
    periodStart: "Starts",
    periodEnd: "Ends",
    endsBeforeStart: "The end date is before the start date.",
    periodFrom: (date) => `From ${date}`,
    periodUntil: (date) => `Until ${date}`,
    cadence: "How often",
    duration: "Minutes each time",
    durationPlaceholder: "e.g. 30",
    durationMinutes: (minutes) => `${minutes} min`,
    daysOfWeek: "On these days",
    everyDay: "Every day",
    weekdays: "Mon–Fri",
    weekends: "Sat–Sun",
    linkToGoal: "Part of goal",
    none: "None",
    forGoal: (title) => `For: ${title}`,
    goalsCount: (count) => `Goals (${count})`,
    habitsCount: (count) => `To-dos (${count})`,
    noGoalsYet: "No goals yet",
    noHabitsYet: "No to-dos yet",
    paused: "Paused",
    pause: "Pause",
    resume: "Resume",
    review: "Review",
    reviewOf: (title) => `Review: ${title}`,
    deleteGoalTitle: "Delete this goal?",
    loadingDeletePreview: "Checking what is linked to it…",
    deleteGoalWarning: ({ title, children, habits, reflections }) =>
      `This will permanently delete "${title}"${
        children ? `, ${children} linked goal${children === 1 ? "" : "s"}` : ""
      }${habits ? `, ${habits} to-do${habits === 1 ? "" : "s"}` : ""}${
        reflections ? `, and ${reflections} review${reflections === 1 ? "" : "s"}` : ""
      }. This cannot be undone.`,
    willDeleteChildren: "Goals that will also be deleted:",
    deleteHabitTitle: "Delete this to-do?",
    deleteHabitWarning: ({ title, reflections }) =>
      `This will permanently delete "${title}"${
        reflections ? ` and ${reflections} review${reflections === 1 ? "" : "s"}` : ""
      }. This cannot be undone.`,
    deleteFailed: "Can't delete it right now. Check your connection and try again.",
    saveFailed: "Not saved. Check your connection and try again.",
    reflectionHistory: (count) => `Reviews (${count})`,
    noReflectionsYet: "No reviews yet. Press Review when you know how it went.",
    linkedHabits: (count) => `To-dos for this goal (${count})`,
    childGoals: (count) => `Smaller goals (${count})`,
  },
  goalsReview: {
    title: "Weekly review",
    result: "How the week went",
    goals: "Goals achieved",
    checkIns: "To-dos achieved",
    nothingYet: "None this week",
    reasonsForMisses: (count) => `What got in the way (${count})`,
    noMissedReasons: "Nothing was missed with a reason this week",
  },
  today: {
    title: "Today",
    pastTitle: "Earlier day",
    pickDay: "Choose a day",
    prevDay: "Previous day",
    nextDay: "Next day",
    backToToday: "Back to today",
    noItemsToday: "Nothing to do on this day",
    addTodo: "Add a to-do",
    left: (n) => `${n} left`,
    allLogged: "Everything is logged",
    logged: (n) => `Logged (${n})`,
    undo: "Undo",
    undoOf: (title) => `Undo: ${title}`,
    loggedAs: (title, outcome) => `${title}: ${outcome}`,
    saveFailed: "Not saved. Check your connection and try again.",
    outcome: "Outcome",
    tag: "What got in the way?",
    why: "Details",
    whyPlaceholder: "e.g. a long meeting",
    reminder: "LINE reminder",
    reminderAt: (time) => `Every day at ${time}`,
    reminderOff: "No time set yet",
    reminderTimeLabel: "Remind me every day at",
    reminderTimeSaved: "Saved",
    reminderTimeFailed: "Not saved. Try again.",
    testReminderButton: "Send a test message now",
    testReminderSending: "Sending…",
    testReminderSent: (count) => `Sent, with ${count} still to do`,
    testReminderNothingPending: "Nothing left to do, so no message was sent",
    testReminderFailed: "Not sent. Try again.",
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
    tabVocab: "Vocabulary",
    tabTest: "Test",

    progress: "Progress",
    patterns: "Sentence patterns",
    patternsStarted: (started, total) => `${started} of ${total} started`,
    mastered: "Mastered",
    learning: "Learning",
    notStarted: "Not started",
    oxfordWords: "Oxford 3000 words",
    aboutKnown: (known, total) => `About ${count(known)} of ${count(total)} known`,
    testedOf: (tested, total) => `${count(tested)} of ${count(total)} tested`,

    listen: "Listen",
    replayAudio: "Play again",
    playWord: "Hear the word",
    playSentence: "Hear the sentence",
    noPatterns: "No sentence patterns yet",
    backToOverview: "Back to overview",
    saveFailed: "Answer not saved. Check your connection.",

    searchPlaceholder: "Search words...",
    allWords: "All",
    allLevels: "All levels",
    allSources: "All sources",
    allTestResults: "All test results",
    resultCount: (n) => `${count(n)} words`,
    noResults: "No words match these filters.",
    prev: "Previous",
    next: "Next",
    pageOf: (cur, total) => `Page ${cur} of ${total}`,
    deleteWord: "Delete",
    deleteWordConfirm: (word) => `Delete "${word}"? This cannot be undone.`,
    addWord: "Add word",
    wordLabel: "Word",
    meaningLabel: "Meaning (Thai)",
    exampleLabel: "Example sentence",
    levelLabel: "Level",
    sourceLabel: "Source",
    posLabel: "Part of speech (optional)",
    wordSaved: "Word saved",
    duplicateWord: (word) => `"${word}" is already in your vocabulary.`,
    invalidWord: "Fill in the word, meaning and example first.",

    roadmap: "Learning Roadmap",
    roadmapSub: "Six phases to build real communication skills",
    phaseStreak: (n) => `${n} day streak`,

    focusClose: "Leave. Your progress is saved",
    focusProgress: (done, total) => `${done} of ${total} done`,
    newPattern: "New pattern",
    roundWordPrompt: "What does this word mean?",
    roundNewWord: "New word",
    roundContinue: "Continue",
    roundNext: "Next",
    roundCheck: "Check",
    roundRetryBadge: "One more time",
    roundBuildPrompt: "Put the words in order to say this",
    roundTapToPlace: "Tap the words below, one at a time",
    roundSayAloud: "Now say it out loud",
    roundCorrect: "Correct!",
    roundNotQuite: "Not quite",
    roundMisplaced: "Not quite. The crossed-out words are extra or out of place",
    roundMissing: "Not quite. Some words are missing",
    roundRetrySave: "Try again",
    roundSaving: "Saving...",
    roundExpired: "This round has expired. Reload to start today's round.",
    roundReload: "Reload",
    roundDone: "Done for today",
    roundDoneToday: "See you tomorrow!",
    roundTotalDays: (n) => `${n} days completed in total`,
    roundNoMiss: "Everything right the first time!",
    roundMissedHeading: (n) => `Missed today (${n})`,

    overviewStreakLabel: "day streak",
    overviewStart: "Start today's round",
    overviewResume: "Continue today's round",
    overviewFinished: "Done for today",
    overviewSeeResult: "See today's result",

    calendarTitle: "Practice calendar",
    calendarPrev: "Previous month",
    calendarNext: "Next month",
    calendarStudied: "completed",
    calendarActive: "practised, round not finished",
    calendarShowDay: (date) => `Show practice on ${date}`,
    weekdaysShort: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],

    dayToday: "Today's practice",
    dayOn: (date) => `Practice on ${date}`,
    dayRoundStarted: "Daily round not finished yet",
    dayEmpty: "No practice on this day.",
    dayEmptyToday: "Nothing practised yet today.",
    dayWords: (n) => `Words (${n})`,
    daySentences: (n) => `Sentences (${n})`,
    dayTest: (n) => `Test (${n})`,
    dayTestLine: (tested, known) => `Tested ${tested} words and knew ${known}`,
    dayTestUnknown: (n) => `Words to learn (${n})`,
    dayMissed: "Missed",

    vocabTestContinue: "Keep testing",
    vocabTestStart: "Test how many words you know",
    testAbout:
      "A set has 50 words and takes about 5 minutes. You can stop midway; the words you have answered are kept.",
    testKnownLabel: "Oxford words you know",
    testTestedLabel: "Oxford words tested",
    ofWords: (n, total) => `${count(n)} of ${count(total)}`,
    testTested: (tested, total) => `Tested ${count(tested)} of ${count(total)} Oxford words`,
    testEstimate: (known, margin) => `About ${count(known)} ± ${count(margin)} words known`,
    testEstimateOf: (known, margin, total) =>
      `About ${count(known)} ± ${count(margin)} of ${count(total)} Oxford words known`,
    testInvite: "Test at least 50 Oxford words to see roughly how many you know.",
    testOthers: (tested, total, estimate) =>
      `Other words: tested ${count(tested)} of ${count(total)}` +
      (estimate ? `, about ${count(estimate.known)} ± ${count(estimate.margin)} known` : ""),
    testFirstSet: "Start the first set",
    testNextSet: "Next set",
    testRetest: (n) => `Retest words you didn't know (${n})`,
    testNextRetestOn: (date) => `Words you didn't know can be retested from ${date}.`,
    testAllDone: "Every word has been tested.",
    testNothingNow: "There is nothing to test right now.",
    testDontKnow: "Don't know",
    testSetDone: (correct, total) => `${correct} of ${total} right`,
    testSetTally: (dontKnow, wrong) => `${dontKnow} don't know, ${wrong} wrong`,
    testUnknownHeading: (n) => `Words to learn from this set (${n})`,
    testLeave: "Stop here",
    testStartFailed: "The set didn't start. Try again.",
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
    short: {
      dashboard: "แดชบอร์ด",
      finance: "การเงิน",
      today: "วันนี้",
      goals: "เป้าหมาย",
      workout: "ฝึกกาย",
      english: "อังกฤษ",
    },
    main: "เมนูหลัก",
    switchLanguage: "Switch to English",
    toLight: "เปลี่ยนเป็นโหมดสว่าง",
    toDark: "เปลี่ยนเป็นโหมดมืด",
  },
  common: {
    save: "บันทึก",
    add: "เพิ่ม",
    edit: "แก้ไข",
    delete: "ลบ",
    back: "กลับ",
    optional: "ไม่บังคับ",
    cancel: "ยกเลิก",
    close: "ปิด",
    options: "ตัวเลือก",
    optionsFor: (title) => `ตัวเลือก: ${title}`,
    pickDate: "เลือกวันที่",
    clearDate: "ล้างวันที่",
    prevMonth: "เดือนก่อนหน้า",
    nextMonth: "เดือนถัดไป",
    loading: "กำลังโหลด",
    outOf: (n, total) => `${n} จาก ${total}`,
  },
  dashboard: {
    title: "แดชบอร์ด",
    todayCard: "สิ่งที่ต้องทำวันนี้",
    todayLeft: (left, total) => `เหลือ ${left} จาก ${total} อย่าง`,
    todayMore: (n) => `และอีก ${n} อย่าง`,
    todayLogged: "วันนี้บันทึกครบแล้ว",
    todayNone: "วันนี้ไม่มีสิ่งที่ต้องทำ",
    checkInsAchieved: "สำเร็จในสัปดาห์นี้",
    goalsCard: "เป้าหมายสัปดาห์นี้",
    goalsAchieved: "สำเร็จแล้ว",
    noGoalsThisWeek: "สัปดาห์นี้ยังไม่มีเป้าหมาย",
    createGoal: "เพิ่มเป้าหมาย",
    weeklyReview: "ดูรีวิวรายสัปดาห์",
    budgetCard: "งบเดือนนี้",
    noBudgetSet: "ยังไม่ได้ตั้งงบเดือนนี้",
    setUpBudget: "ตั้งงบ",
  },
  finance: {
    title: "การเงิน",
    monthlyReview: "รีวิวรายเดือน",
    monthBudget: "งบเดือนนี้",
    spentOf: (spent, target) => `${spent} จาก ${target}`,
    left: (money) => `เหลือ ${money}`,
    overBy: (money) => `เกินงบ ${money}`,
    noBudget: "ยังไม่ได้ตั้งงบเดือนนี้ ใส่รายได้แล้วแอปจะแบ่งให้เป็นสามกลุ่ม",
    budgetSettings: "รายได้และสัดส่วนงบ",
    monthlyIncome: "รายได้เดือนนี้",
    split: "แบ่งเป็น (%)",
    splitTotal: (total) => `ตอนนี้รวมกันได้ ${total}% ไม่ใช่ 100%`,
    saveBudget: "บันทึกงบ",
    budgetSaved: "บันทึกแล้ว",
    categories: "หมวดหมู่",
    categoryName: "ชื่อ",
    categoryNamePlaceholder: "เช่น ค่าเดินทาง",
    bucket: "กลุ่ม",
    addCategory: "เพิ่มหมวดหมู่",
    noCategoriesYet: "ยังไม่มีหมวดหมู่",
    deleteCategory: (name) => `ลบหมวด ${name}`,
    deleteCategoryConfirm: (name) => `ลบหมวด "${name}" ใช่ไหม`,
    categoryInUse: (name) => `ลบ "${name}" ไม่ได้ เพราะมีรายการที่ใช้หมวดนี้อยู่`,
    addTransaction: "เพิ่มรายการ",
    addCategoriesFirst: "เพิ่มหมวดหมู่ก่อน แล้วจะบันทึกรายจ่ายได้",
    amount: "จำนวนเงิน (บาท)",
    category: "หมวดหมู่",
    date: "วันที่",
    note: "โน้ต",
    notePlaceholder: "จ่ายค่าอะไร",
    added: (money, category) => `เพิ่มแล้ว ${category} ${money}`,
    saveFailed: "บันทึกไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองอีกครั้ง",
    transactions: (count) => `รายการเดือนนี้ (${count})`,
    noTransactionsThisMonth: "เดือนนี้ยังไม่มีรายการ",
    deleteTransaction: (what) => `ลบ ${what}`,
    deleteTransactionConfirm: (what) => `ลบ ${what} ใช่ไหม`,
    scanSlip: "สแกนสลิป",
    scanSlipDialogTitle: "สแกนสลิปโอนเงิน",
    scanSlipUploadLabel: "รูปสลิป",
    scanSlipSubmit: "อ่านสลิป",
    scanSlipExtracting: "กำลังอ่านสลิป…",
    scanSlipFailed: "อ่านสลิปนี้ไม่ออก กรอกเองได้เลย",
  },
  review: {
    withinPlan: "อยู่ในงบ",
    overBudget: "เกินงบ",
    totalSpent: "ใช้ไปเดือนนี้",
    ofPlan: (target) => `จากงบ ${target}`,
    topCategories: "หมวดที่ใช้มากสุด",
    noSpendingData: "เดือนนี้ยังไม่มีรายการ",
  },
  goals: {
    title: "เป้าหมาย",
    addGoal: "เพิ่มเป้าหมาย",
    editGoal: "แก้ไขเป้าหมาย",
    addHabit: "เพิ่มสิ่งที่ต้องทำ",
    editHabit: "แก้ไขสิ่งที่ต้องทำ",
    goalTitle: "เป้าหมาย",
    goalTitlePlaceholder: "อยากทำอะไรให้สำเร็จ",
    habitTitle: "สิ่งที่ต้องทำ",
    habitTitlePlaceholder: "เช่น อ่านหนังสือ 10 หน้า",
    domain: "ด้าน",
    periodStart: "เริ่ม",
    periodEnd: "สิ้นสุด",
    endsBeforeStart: "วันสิ้นสุดอยู่ก่อนวันเริ่ม",
    periodFrom: (date) => `ตั้งแต่ ${date}`,
    periodUntil: (date) => `ถึง ${date}`,
    cadence: "บ่อยแค่ไหน",
    duration: "ใช้เวลากี่นาที",
    durationPlaceholder: "เช่น 30",
    durationMinutes: (minutes) => `${minutes} นาที`,
    daysOfWeek: "ทำวันไหนบ้าง",
    everyDay: "ทุกวัน",
    weekdays: "จ.–ศ.",
    weekends: "ส.–อา.",
    linkToGoal: "เป็นส่วนหนึ่งของเป้าหมาย",
    none: "ไม่ผูก",
    forGoal: (title) => `เพื่อ: ${title}`,
    goalsCount: (count) => `เป้าหมาย (${count})`,
    habitsCount: (count) => `สิ่งที่ต้องทำ (${count})`,
    noGoalsYet: "ยังไม่มีเป้าหมาย",
    noHabitsYet: "ยังไม่มีสิ่งที่ต้องทำ",
    paused: "หยุดไว้",
    pause: "หยุดไว้ก่อน",
    resume: "ทำต่อ",
    review: "รีวิว",
    reviewOf: (title) => `รีวิว: ${title}`,
    deleteGoalTitle: "ลบเป้าหมายนี้?",
    loadingDeletePreview: "กำลังเช็กว่ามีอะไรผูกอยู่บ้าง…",
    deleteGoalWarning: ({ title, children, habits, reflections }) =>
      `จะลบ "${title}"${children ? ` เป้าหมายย่อย ${children} รายการ` : ""}${
        habits ? ` สิ่งที่ต้องทำ ${habits} รายการ` : ""
      }${reflections ? ` และรีวิว ${reflections} ครั้ง` : ""} ถาวร กู้คืนไม่ได้`,
    willDeleteChildren: "เป้าหมายย่อยที่จะถูกลบไปด้วย:",
    deleteHabitTitle: "ลบสิ่งที่ต้องทำนี้?",
    deleteHabitWarning: ({ title, reflections }) =>
      `จะลบ "${title}"${reflections ? ` และรีวิว ${reflections} ครั้ง` : ""} ถาวร กู้คืนไม่ได้`,
    deleteFailed: "ตอนนี้ลบไม่ได้ เช็กอินเทอร์เน็ตแล้วลองอีกครั้ง",
    saveFailed: "บันทึกไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองอีกครั้ง",
    reflectionHistory: (count) => `รีวิวที่ผ่านมา (${count})`,
    noReflectionsYet: "ยังไม่มีรีวิว กด \"รีวิว\" เมื่อรู้ผลแล้ว",
    linkedHabits: (count) => `สิ่งที่ต้องทำของเป้าหมายนี้ (${count})`,
    childGoals: (count) => `เป้าหมายย่อย (${count})`,
  },
  goalsReview: {
    title: "รีวิวรายสัปดาห์",
    result: "ผลของสัปดาห์นี้",
    goals: "เป้าหมายที่สำเร็จ",
    checkIns: "สิ่งที่ต้องทำที่สำเร็จ",
    nothingYet: "สัปดาห์นี้ยังไม่มี",
    reasonsForMisses: (count) => `พลาดเพราะอะไร (${count})`,
    noMissedReasons: "สัปดาห์นี้ไม่มีรายการที่พลาดแบบมีเหตุผลไว้",
  },
  today: {
    title: "วันนี้",
    pastTitle: "บันทึกย้อนหลัง",
    pickDay: "เลือกวัน",
    prevDay: "วันก่อนหน้า",
    nextDay: "วันถัดไป",
    backToToday: "กลับมาวันนี้",
    noItemsToday: "ไม่มีสิ่งที่ต้องทำ",
    addTodo: "เพิ่มสิ่งที่ต้องทำ",
    left: (n) => `เหลืออีก ${n} อย่าง`,
    allLogged: "บันทึกครบทุกอย่างแล้ว",
    logged: (n) => `บันทึกแล้ว (${n})`,
    undo: "เลิกทำ",
    undoOf: (title) => `เลิกทำ: ${title}`,
    loggedAs: (title, outcome) => `${title}: ${outcome}`,
    saveFailed: "บันทึกไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองอีกครั้ง",
    outcome: "ผลลัพธ์",
    tag: "ติดเรื่องอะไร",
    why: "รายละเอียด",
    whyPlaceholder: "เช่น ประชุมยาว",
    reminder: "แจ้งเตือนทาง LINE",
    reminderAt: (time) => `ทุกวัน เวลา ${time} น.`,
    reminderOff: "ยังไม่ได้ตั้งเวลา",
    reminderTimeLabel: "เตือนทุกวันเวลา",
    reminderTimeSaved: "บันทึกแล้ว",
    reminderTimeFailed: "บันทึกไม่สำเร็จ ลองอีกครั้ง",
    testReminderButton: "ส่งข้อความทดสอบตอนนี้",
    testReminderSending: "กำลังส่ง…",
    testReminderSent: (count) => `ส่งแล้ว มีค้าง ${count} อย่าง`,
    testReminderNothingPending: "ไม่มีอะไรค้าง เลยไม่ได้ส่ง",
    testReminderFailed: "ส่งไม่สำเร็จ ลองอีกครั้ง",
  },
  enums: {
    outcome: {
      achieved: "สำเร็จ",
      partial: "บางส่วน",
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
    tabVocab: "คลังคำ",
    tabTest: "ทดสอบ",

    progress: "ความคืบหน้า",
    patterns: "รูปประโยค",
    patternsStarted: (started, total) => `เริ่มแล้ว ${started} จาก ${total}`,
    mastered: "จำได้แล้ว",
    learning: "กำลังเรียนรู้",
    notStarted: "ยังไม่เริ่ม",
    oxfordWords: "คำ Oxford 3000",
    aboutKnown: (known, total) => `รู้ประมาณ ${count(known)} จาก ${count(total)}`,
    testedOf: (tested, total) => `ทดสอบแล้ว ${count(tested)} จาก ${count(total)}`,

    listen: "ฟังเสียง",
    replayAudio: "ฟังอีกครั้ง",
    playWord: "ฟังเสียงคำนี้",
    playSentence: "ฟังประโยคนี้",
    noPatterns: "ยังไม่มีรูปประโยค",
    backToOverview: "กลับไปหน้าภาพรวม",
    saveFailed: "บันทึกคำตอบไม่สำเร็จ เช็กอินเทอร์เน็ตดูนะ",

    searchPlaceholder: "ค้นหาคำศัพท์...",
    allWords: "ทั้งหมด",
    allLevels: "ทุกระดับ",
    allSources: "ทุกแหล่งที่มา",
    allTestResults: "ทุกผลทดสอบ",
    resultCount: (n) => `${count(n)} คำ`,
    noResults: "ไม่พบคำศัพท์ที่ตรงกับตัวกรองนี้",
    prev: "ก่อนหน้า",
    next: "ถัดไป",
    pageOf: (cur, total) => `หน้า ${cur} จาก ${total}`,
    deleteWord: "ลบ",
    deleteWordConfirm: (word) => `ลบคำว่า "${word}" ใช่ไหม? ไม่สามารถกู้คืนได้`,
    addWord: "เพิ่มคำศัพท์",
    wordLabel: "คำศัพท์",
    meaningLabel: "ความหมาย (ภาษาไทย)",
    exampleLabel: "ตัวอย่างประโยค",
    levelLabel: "ระดับ",
    sourceLabel: "แหล่งที่มา",
    posLabel: "ชนิดของคำ (ไม่บังคับ)",
    wordSaved: "บันทึกคำศัพท์แล้ว",
    duplicateWord: (word) => `"${word}" มีอยู่ในคลังคำศัพท์ของคุณแล้ว`,
    invalidWord: "ใส่คำศัพท์ ความหมาย และตัวอย่างประโยคให้ครบก่อนนะ",

    roadmap: "แผนการฝึกภาษาอังกฤษ",
    roadmapSub: "6 เฟส เพื่อสร้างทักษะการสื่อสารที่ใช้ได้จริง",
    phaseStreak: (n) => `ทำต่อเนื่อง ${n} วัน`,

    focusClose: "ออกจากหน้าฝึก ความคืบหน้าเก็บไว้แล้ว",
    focusProgress: (done, total) => `ทำแล้ว ${done} จาก ${total} ข้อ`,
    newPattern: "รูปประโยคใหม่",
    roundWordPrompt: "คำนี้แปลว่าอะไร",
    roundNewWord: "คำใหม่",
    roundContinue: "ไปต่อ",
    roundNext: "ต่อไป",
    roundCheck: "ตรวจ",
    roundRetryBadge: "ลองอีกรอบ",
    roundBuildPrompt: "เรียงคำให้เป็นประโยคนี้",
    roundTapToPlace: "แตะคำด้านล่างเพื่อวางทีละคำ",
    roundSayAloud: "ลองพูดตามดูนะ",
    roundCorrect: "ถูกต้อง!",
    roundNotQuite: "ยังไม่ถูก",
    roundMisplaced: "ยังไม่ถูก คำที่ขีดไว้ผิดที่หรือเกินมา",
    roundMissing: "ยังไม่ถูก ยังขาดบางคำ",
    roundRetrySave: "ลองอีกครั้ง",
    roundSaving: "กำลังบันทึก...",
    roundExpired: "รอบนี้หมดเวลาแล้ว โหลดหน้าใหม่เพื่อเริ่มรอบของวันนี้",
    roundReload: "โหลดหน้าใหม่",
    roundDone: "เรียนจบวันนี้แล้ว",
    roundDoneToday: "พรุ่งนี้กลับมาเล่นต่อนะ",
    roundTotalDays: (n) => `เรียนจบทั้งหมด ${n} วัน`,
    roundNoMiss: "ถูกทุกข้อตั้งแต่ครั้งแรก!",
    roundMissedHeading: (n) => `ข้อที่พลาดวันนี้ (${n})`,

    overviewStreakLabel: "วันต่อเนื่อง",
    overviewStart: "เริ่มรอบวันนี้",
    overviewResume: "เล่นรอบวันนี้ต่อ",
    overviewFinished: "วันนี้เรียนจบแล้ว",
    overviewSeeResult: "ดูผลรอบวันนี้",

    calendarTitle: "ปฏิทินการฝึก",
    calendarPrev: "เดือนก่อน",
    calendarNext: "เดือนถัดไป",
    calendarStudied: "เรียนจบ",
    calendarActive: "มีการฝึก แต่รอบยังไม่จบ",
    calendarShowDay: (date) => `ดูสิ่งที่ฝึกวันที่ ${date}`,
    weekdaysShort: ["จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"],

    dayToday: "วันนี้ฝึกอะไรไปบ้าง",
    dayOn: (date) => `สิ่งที่ฝึกเมื่อ${date}`,
    dayRoundStarted: "รอบรายวันยังไม่จบ",
    dayEmpty: "วันนี้ไม่มีการฝึก",
    dayEmptyToday: "วันนี้ยังไม่ได้ฝึก",
    dayWords: (n) => `คำศัพท์ (${n})`,
    daySentences: (n) => `ประโยค (${n})`,
    dayTest: (n) => `ทดสอบ (${n})`,
    dayTestLine: (tested, known) => `ทดสอบ ${tested} คำ รู้แล้ว ${known} คำ`,
    dayTestUnknown: (n) => `คำที่ยังไม่รู้ (${n})`,
    dayMissed: "ตอบผิด",

    vocabTestContinue: "ทดสอบต่อ",
    vocabTestStart: "ทดสอบว่ารู้กี่คำ",
    testAbout: "ชุดละ 50 คำ ใช้เวลาราว 5 นาที หยุดกลางคันได้ คำที่ตอบไปแล้วไม่หาย",
    testKnownLabel: "คำ Oxford ที่รู้",
    testTestedLabel: "คำ Oxford ที่ทดสอบแล้ว",
    ofWords: (n, total) => `${count(n)} จาก ${count(total)}`,
    testTested: (tested, total) => `ทดสอบคำ Oxford แล้ว ${count(tested)} จาก ${count(total)} คำ`,
    testEstimate: (known, margin) => `รู้แล้วประมาณ ${count(known)} ± ${count(margin)} คำ`,
    testEstimateOf: (known, margin, total) =>
      `รู้คำ Oxford แล้วประมาณ ${count(known)} ± ${count(margin)} จาก ${count(total)} คำ`,
    testInvite: "ทดสอบคำ Oxford อย่างน้อย 50 คำ แล้วจะเห็นว่ารู้ประมาณกี่คำ",
    testOthers: (tested, total, estimate) =>
      `คำอื่นนอก Oxford ทดสอบแล้ว ${count(tested)} จาก ${count(total)} คำ` +
      (estimate ? ` รู้ประมาณ ${count(estimate.known)} ± ${count(estimate.margin)} คำ` : ""),
    testFirstSet: "เริ่มชุดแรก",
    testNextSet: "ทำชุดต่อไป",
    testRetest: (n) => `ทดสอบซ้ำคำที่ยังไม่รู้ (${n})`,
    testNextRetestOn: (date) => `คำที่ยังไม่รู้ทดสอบซ้ำได้ตั้งแต่ ${date}`,
    testAllDone: "ทดสอบครบทุกคำแล้ว",
    testNothingNow: "ตอนนี้ยังไม่มีคำให้ทดสอบ",
    testDontKnow: "ไม่รู้",
    testSetDone: (correct, total) => `ถูก ${correct} จาก ${total} คำ`,
    testSetTally: (dontKnow, wrong) => `ไม่รู้ ${dontKnow} คำ ตอบผิด ${wrong} คำ`,
    testUnknownHeading: (n) => `คำที่ยังไม่รู้ในชุดนี้ (${n})`,
    testLeave: "พอแค่นี้ก่อน",
    testStartFailed: "เริ่มชุดไม่สำเร็จ ลองอีกครั้งนะ",
  },
};
