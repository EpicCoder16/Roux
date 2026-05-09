export const user = {
  id: 1,
  name: "Alex",
  level: 12,
  coins: 1245,
  streak: 7,
  totalRecipesCooked: 48,
  dailyGoal: {
    target: 2,
    current: 1,
  },
  weeklyStreak: [5, 7, 6, 5, 4, 6, 5], // Mon-Sun
  recipesCooked: 5, // For upload unlock check
};

// Recipe feed - cooking quests (used by CookPage - separate from community recipes)
export const recipeQuests = [
  {
    id: 1,
    title: "15-Minute Fried Rice",
    creator: {
      id: 8,
      name: "@jay",
      avatar: "J",
      recipesCreated: 15,
      coinsEarned: 2800,
    },
    timeMinutes: 15,
    difficulty: "Beginner",
    coinReward: 20,
    cookedCount: 892,
    isTodayQuest: false,
    steps: [
      {
        id: 1,
        instruction: "Heat 2 tablespoons of oil in a large pan over high heat",
        image: null,
      },
      {
        id: 2,
        instruction: "Add 2 beaten eggs and scramble quickly, remove and set aside",
        image: null,
      },
      {
        id: 3,
        instruction: "Add 1 cup of cooked rice and break up any clumps",
        image: null,
      },
      {
        id: 4,
        instruction: "Stir in 2 tablespoons of soy sauce and mix well",
        image: null,
      },
      {
        id: 5,
        instruction: "Add the scrambled eggs back in, along with chopped scallions",
        image: null,
      },
    ],
  },
  {
    id: 4,
    title: "One-Pan Roasted Vegetables",
    creator: {
      id: 19,
      name: "@jamie",
      avatar: "J",
      recipesCreated: 8,
      coinsEarned: 1200,
    },
    timeMinutes: 35,
    difficulty: "Easy",
    coinReward: 25,
    cookedCount: 2156,
    isTodayQuest: false,
    steps: [
      {
        id: 1,
        instruction: "Preheat oven to 425°F",
        image: null,
      },
      {
        id: 2,
        instruction: "Chop 2 bell peppers, 1 zucchini, and 1 red onion into 1-inch pieces",
        image: null,
      },
      {
        id: 3,
        instruction: "Toss vegetables with 3 tablespoons of olive oil, salt, and pepper",
        image: null,
      },
      {
        id: 4,
        instruction: "Spread on a baking sheet in a single layer",
        image: null,
      },
      {
        id: 5,
        instruction: "Roast for 25-30 minutes, tossing halfway, until edges are golden",
        image: null,
      },
    ],
  },
  {
    id: 6,
    title: "Beginner Knife Skills (Onions)",
    creator: {
      id: 3,
      name: "Roux",
      avatar: "R",
      recipesCreated: 45,
      coinsEarned: 15000,
    },
    timeMinutes: 20,
    difficulty: "Beginner",
    coinReward: 18,
    cookedCount: 5432,
    isTodayQuest: false,
    steps: [
      {
        id: 1,
        instruction: "Cut the onion in half from root to tip",
        image: null,
      },
      {
        id: 2,
        instruction: "Place cut-side down, make horizontal cuts almost to the root (don't cut through)",
        image: null,
      },
      {
        id: 3,
        instruction: "Make vertical cuts from top to bottom, spacing them evenly",
        image: null,
      },
      {
        id: 4,
        instruction: "Slice across the cuts to create even dice",
        image: null,
      },
    ],
  },
];

export const dailyTip = {
  id: 1,
  title: "Kitchen Tip",
  content: "When sautéing, let your pan get hot before adding oil. A hot pan ensures ingredients sear properly instead of steaming.",
  category: "Technique",
};

export const practiceDrills = [
  {
    id: 1,
    name: "Knife Skills",
    description: "Practice precision cutting techniques",
    icon: "🔪",
  },
  {
    id: 2,
    name: "Timing",
    description: "Develop your sense of cooking time",
    icon: "⏱️",
  },
  {
    id: 3,
    name: "Seasoning",
    description: "Learn to balance flavors",
    icon: "🧂",
  },
  {
    id: 4,
    name: "Heat Control",
    description: "Understand temperature management",
    icon: "🔥",
  },
];

export const shopItems = [
  {
    id: 1,
    name: "Streak Saver",
    description: "Protect your streak from one missed day",
    price: 200,
    type: "streak_saver",
    icon: "🛡️",
  },
  {
    id: 2,
    name: "Double Coins Boost",
    description: "Earn double coins for your next 5 recipes",
    price: 150,
    type: "boost",
    icon: "⚡",
  },
  {
    id: 3,
    name: "Time Extension",
    description: "Add 10 minutes to recipe timers",
    price: 100,
    type: "boost",
    icon: "⏰",
  },
  {
    id: 4,
    name: "Chef's Hat",
    description: "Show off your culinary style",
    price: 80,
    type: "cosmetic",
    icon: "👨‍🍳",
  },
  {
    id: 5,
    name: "Golden Apron",
    description: "A prestigious apron for master chefs",
    price: 300,
    type: "cosmetic",
    icon: "🥇",
  },
];

export const achievements = [
  {
    id: 1,
    name: "First Cook",
    description: "Cook your first recipe",
    unlocked: true,
    icon: "🎯",
  },
  {
    id: 2,
    name: "Week Warrior",
    description: "Maintain a 7-day streak",
    unlocked: true,
    icon: "🔥",
  },
  {
    id: 3,
    name: "Coin Collector",
    description: "Earn 500 coins",
    unlocked: true,
    icon: "🪙",
  },
  {
    id: 4,
    name: "Community Cook",
    description: "Cook 10 community recipes",
    unlocked: true,
    icon: "⭐",
  },
  {
    id: 5,
    name: "Creator",
    description: "Upload your first recipe",
    unlocked: false,
    icon: "👥",
  },
  {
    id: 6,
    name: "Perfect Week",
    description: "Cook a recipe every day for 7 days",
    unlocked: false,
    icon: "✨",
  },
];