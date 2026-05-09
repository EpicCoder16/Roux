/**
 * SEED RECIPES - Demo/Testing Content
 * 
 * 📁 DROP IMAGES IN: /public/recipe-images/
 * Then paste the image path in each recipe's `image` field below
 * Example: image: "/recipe-images/garlic-butter-pasta.jpg"
 * 
 * All recipes are pre-filled for testing the Community and Cook pages.
 * Swap out images by updating the `image` field in each recipe object.
 */

export const seedRecipes = [
  // Garlic Butter Pasta
  {
    id: 'seed-1',
    title: 'Garlic Butter Pasta',
    description: 'Quick and creamy pasta dish with fresh garlic, butter, and parmesan. Perfect for busy weeknights.',
    image: '/assets/garlicbutterpasta.jpg',
    difficulty: 'Easy',
    coinReward: 30, // Easy = 30 coins
    timeMinutes: 15,
    servings: 2,
    tags: ['Vegetarian', 'Quick', '<20 min', 'Italian'],
    ingredients: [
      { item: 'Pasta', amount: '200g' },
      { item: 'Butter', amount: '4 tbsp' },
      { item: 'Garlic cloves', amount: '4, minced' },
      { item: 'Parmesan cheese', amount: '1/2 cup, grated' },
      { item: 'Fresh parsley', amount: '2 tbsp, chopped' },
      { item: 'Salt and pepper', amount: 'to taste' },
    ],
    steps: [
      { title: 'Boil pasta', instructions: 'Bring a large pot of salted water to boil. Cook pasta according to package directions until al dente.', timerMinutes: null },
      { title: 'Sauté garlic', instructions: 'While pasta cooks, melt butter in a large pan over medium heat. Add minced garlic and cook for 1-2 minutes until fragrant.', timerMinutes: 2 },
      { title: 'Combine', instructions: 'Reserve 1/2 cup pasta water, then drain pasta. Add pasta to the pan with butter and garlic. Toss to coat.', timerMinutes: null },
      { title: 'Finish', instructions: 'Add grated parmesan and a splash of pasta water. Toss until creamy. Stir in parsley and season with salt and pepper.', timerMinutes: null },
    ],
    creator: { name: 'Roux Test Kitchen', id: 'roux-team' },
    stats: {
      cooks: 1247,
      likes: 892,
      favorites: 156,
      avgRating: 4.7,
      ratingsCount: 423,
    },
  },
  {
    id: 'seed-2',
    title: 'One-Pan Lemon Chicken',
    description: 'Tender chicken with bright lemon flavor, all cooked in one pan for easy cleanup.',
    image: '/assets/onepanlemonchicken.jpg',
    difficulty: 'Medium',
    coinReward: 50, // Medium = 50 coins
    timeMinutes: 30,
    servings: 4,
    tags: ['Chicken', 'One-Pan', '<30 min', 'High Protein'],
    ingredients: [
      { item: 'Chicken thighs', amount: '6 pieces, bone-in' },
      { item: 'Lemon', amount: '2, juiced + sliced' },
      { item: 'Olive oil', amount: '2 tbsp' },
      { item: 'Garlic', amount: '3 cloves, minced' },
      { item: 'Fresh thyme', amount: '2 sprigs' },
      { item: 'Salt and pepper', amount: 'to taste' },
    ],
    steps: [
      { title: 'Preheat oven', instructions: 'Preheat oven to 425°F (220°C).', timerMinutes: null },
      { title: 'Season chicken', instructions: 'Pat chicken thighs dry. Season generously with salt and pepper on both sides.', timerMinutes: null },
      { title: 'Sear chicken', instructions: 'Heat olive oil in an oven-safe skillet over medium-high heat. Sear chicken skin-side down for 4-5 minutes until golden.', timerMinutes: 5 },
      { title: 'Flip and add aromatics', instructions: 'Flip chicken. Add garlic, lemon slices, and thyme around the chicken.', timerMinutes: null },
      { title: 'Bake', instructions: 'Transfer skillet to oven. Bake for 20-25 minutes until chicken reaches 165°F.', timerMinutes: 20 },
      { title: 'Finish', instructions: 'Remove from oven. Drizzle with fresh lemon juice. Rest 5 minutes before serving.', timerMinutes: null },
    ],
    creator: { name: 'Roux Test Kitchen', id: 'roux-team' },
    stats: {
      cooks: 2156,
      likes: 1456,
      favorites: 298,
      avgRating: 4.8,
      ratingsCount: 687,
    },
  },
  {
    id: 'seed-3',
    title: 'Creamy Tomato Basil Soup',
    description: 'Rich and comforting soup with fresh basil and a touch of cream. Pairs perfectly with grilled cheese.',
    image: '/assets/creamytomatobasilsoup.jpg',
    difficulty: 'Easy',
    coinReward: 30, // Easy = 30 coins
    timeMinutes: 25,
    servings: 4,
    tags: ['Vegetarian', 'Soup', 'Comfort Food'],
    ingredients: [
      { item: 'Canned tomatoes', amount: '28oz can, diced' },
      { item: 'Onion', amount: '1 medium, diced' },
      { item: 'Garlic', amount: '3 cloves, minced' },
      { item: 'Fresh basil', amount: '1/2 cup, chopped' },
      { item: 'Heavy cream', amount: '1/2 cup' },
      { item: 'Olive oil', amount: '2 tbsp' },
      { item: 'Salt and pepper', amount: 'to taste' },
    ],
    steps: [
      { title: 'Sauté vegetables', instructions: 'Heat olive oil in a large pot. Add onion and cook until soft, about 5 minutes. Add garlic and cook 1 minute more.', timerMinutes: 6 },
      { title: 'Add tomatoes', instructions: 'Add canned tomatoes with their juices. Bring to a simmer and cook for 10 minutes.', timerMinutes: 10 },
      { title: 'Blend', instructions: 'Use an immersion blender or transfer to blender in batches. Blend until smooth.', timerMinutes: null },
      { title: 'Finish', instructions: 'Return to pot if needed. Stir in heavy cream and fresh basil. Season with salt and pepper. Serve hot.', timerMinutes: null },
    ],
    creator: { name: 'Roux Test Kitchen', id: 'roux-team' },
    stats: {
      cooks: 1890,
      likes: 1234,
      favorites: 267,
      avgRating: 4.6,
      ratingsCount: 512,
    },
  },
  {
    id: 'seed-4',
    title: 'Loaded Baked Potatoes',
    description: 'Crispy baked potatoes topped with cheese, bacon, sour cream, and chives. A classic comfort food.',
    image: '/assets/loadedbakedpotatoes.png',
    difficulty: 'Easy',
    coinReward: 30, // Easy = 30 coins
    timeMinutes: 60,
    servings: 4,
    tags: ['Vegetarian Option', 'Comfort Food', 'Dinner'],
    ingredients: [
      { item: 'Russet potatoes', amount: '4 large' },
      { item: 'Olive oil', amount: '2 tbsp' },
      { item: 'Cheddar cheese', amount: '1 cup, shredded' },
      { item: 'Bacon', amount: '6 strips, cooked and crumbled' },
      { item: 'Sour cream', amount: '1/2 cup' },
      { item: 'Green onions', amount: '3, chopped' },
      { item: 'Salt and pepper', amount: 'to taste' },
    ],
    steps: [
      { title: 'Prep potatoes', instructions: 'Preheat oven to 400°F. Scrub potatoes clean and dry. Prick all over with a fork.', timerMinutes: null },
      { title: 'Bake', instructions: 'Rub potatoes with olive oil and sprinkle with salt. Place directly on oven rack. Bake for 50-60 minutes until tender.', timerMinutes: 55 },
      { title: 'Cook bacon', instructions: 'While potatoes bake, cook bacon until crispy. Crumble and set aside.', timerMinutes: null },
      { title: 'Prepare toppings', instructions: 'Shred cheese, chop green onions, and prepare sour cream.', timerMinutes: null },
      { title: 'Assemble', instructions: 'Slice open baked potatoes. Fluff insides with a fork. Top with cheese, bacon, sour cream, and green onions.', timerMinutes: null },
    ],
    creator: { name: 'Roux Test Kitchen', id: 'roux-team' },
    stats: {
      cooks: 1654,
      likes: 987,
      favorites: 189,
      avgRating: 4.5,
      ratingsCount: 445,
    },
  },
  {
    id: 'seed-5',
    title: 'Honey Soy Stir-Fry',
    description: 'Sweet and savory stir-fry with tender vegetables and your choice of protein. Ready in minutes.',
    image: '/assets/honey-soy-stir-fry.jpg',
    difficulty: 'Medium',
    coinReward: 50, // Medium = 50 coins
    timeMinutes: 20,
    servings: 3,
    tags: ['Quick', '<20 min', 'Asian', 'High Protein'],
    ingredients: [
      { item: 'Protein (chicken/beef/tofu)', amount: '1 lb, sliced' },
      { item: 'Broccoli', amount: '2 cups, florets' },
      { item: 'Bell pepper', amount: '1, sliced' },
      { item: 'Soy sauce', amount: '3 tbsp' },
      { item: 'Honey', amount: '2 tbsp' },
      { item: 'Garlic', amount: '2 cloves, minced' },
      { item: 'Ginger', amount: '1 tsp, grated' },
      { item: 'Cornstarch', amount: '1 tbsp' },
    ],
    steps: [
      { title: 'Prepare sauce', instructions: 'Mix soy sauce, honey, garlic, and ginger in a small bowl. Set aside.', timerMinutes: null },
      { title: 'Cook protein', instructions: 'Heat oil in a wok or large pan over high heat. Add protein and cook until browned, about 4-5 minutes.', timerMinutes: 5 },
      { title: 'Add vegetables', instructions: 'Add broccoli and bell pepper. Stir-fry for 3-4 minutes until crisp-tender.', timerMinutes: 3 },
      { title: 'Add sauce', instructions: 'Pour sauce over everything. Mix cornstarch with 2 tbsp water, add to pan. Cook until sauce thickens, 1-2 minutes.', timerMinutes: 2 },
      { title: 'Serve', instructions: 'Serve immediately over rice or noodles.', timerMinutes: null },
    ],
    creator: { name: 'Roux Test Kitchen', id: 'roux-team' },
    stats: {
      cooks: 2341,
      likes: 1678,
      favorites: 345,
      avgRating: 4.7,
      ratingsCount: 789,
    },
  },
  {
    id: 'seed-6',
    title: 'Cheesy Skillet Quesadillas',
    description: 'Crispy, cheesy quesadillas loaded with your favorite fillings. Perfect for a quick meal or snack.',
    image: '/assets/cheesyskilletquesadillas.png',
    difficulty: 'Easy',
    coinReward: 30, // Easy = 30 coins
    timeMinutes: 10,
    servings: 2,
    tags: ['Vegetarian Option', 'Quick', '<20 min', 'Mexican'],
    ingredients: [
      { item: 'Flour tortillas', amount: '4 large' },
      { item: 'Shredded cheese', amount: '2 cups (cheddar/monterey jack mix)' },
      { item: 'Cooked chicken (optional)', amount: '1 cup, shredded' },
      { item: 'Bell peppers', amount: '1/2 cup, diced' },
      { item: 'Black beans', amount: '1/2 cup, drained' },
      { item: 'Salsa', amount: 'for serving' },
    ],
    steps: [
      { title: 'Prep fillings', instructions: 'Shred cheese and prepare any fillings like chicken, peppers, or beans.', timerMinutes: null },
      { title: 'Assemble', instructions: 'Lay tortilla flat. Spread cheese and fillings on one half. Fold other half over.', timerMinutes: null },
      { title: 'Cook first side', instructions: 'Heat a dry skillet over medium heat. Cook quesadilla for 2-3 minutes until golden and crispy.', timerMinutes: 3 },
      { title: 'Flip and finish', instructions: 'Flip carefully. Cook for another 2-3 minutes until cheese is melted and second side is golden.', timerMinutes: 3 },
      { title: 'Serve', instructions: 'Cut into wedges and serve with salsa and sour cream.', timerMinutes: null },
    ],
    creator: { name: 'Roux Test Kitchen', id: 'roux-team' },
    stats: {
      cooks: 1456,
      likes: 1012,
      favorites: 234,
      avgRating: 4.6,
      ratingsCount: 567,
    },
  },
  {
    id: 'seed-7',
    title: 'Crispy Oven Fries',
    description: 'Golden, crispy fries made in the oven. Healthier than deep-fried but just as delicious.',
    image: '/assets/crispyovenfries.jpg',
    difficulty: 'Easy',
    coinReward: 30, // Easy = 30 coins
    timeMinutes: 35,
    servings: 4,
    tags: ['Vegetarian', 'Side Dish', 'Comfort Food'],
    ingredients: [
      { item: 'Russet potatoes', amount: '4 large' },
      { item: 'Olive oil', amount: '3 tbsp' },
      { item: 'Salt', amount: 'to taste' },
      { item: 'Paprika', amount: '1 tsp (optional)' },
      { item: 'Garlic powder', amount: '1/2 tsp (optional)' },
    ],
    steps: [
      { title: 'Preheat oven', instructions: 'Preheat oven to 425°F (220°C). Line a baking sheet with parchment paper.', timerMinutes: null },
      { title: 'Cut potatoes', instructions: 'Cut potatoes into 1/2-inch sticks. Rinse in cold water to remove starch.', timerMinutes: null },
      { title: 'Dry and season', instructions: 'Pat potatoes completely dry. Toss with olive oil, salt, paprika, and garlic powder.', timerMinutes: null },
      { title: 'Arrange', instructions: 'Spread potatoes in a single layer on baking sheet. Do not overcrowd.', timerMinutes: null },
      { title: 'Bake', instructions: 'Bake for 25-30 minutes, flipping halfway through, until golden and crispy.', timerMinutes: 25 },
      { title: 'Serve', instructions: 'Remove from oven and immediately season with additional salt if needed. Serve hot.', timerMinutes: null },
    ],
    creator: { name: 'Roux Test Kitchen', id: 'roux-team' },
    stats: {
      cooks: 2987,
      likes: 2134,
      favorites: 456,
      avgRating: 4.8,
      ratingsCount: 1023,
    },
  },
  {
    id: 'seed-8',
    title: 'Classic Grilled Cheese',
    description: 'The perfect grilled cheese sandwich - golden, crispy, and ooey-gooey. A timeless favorite.',
    image: '/assets/classicgrilledcheese.png',
    difficulty: 'Easy',
    coinReward: 30, // Easy = 30 coins
    timeMinutes: 10,
    servings: 1,
    tags: ['Vegetarian', 'Quick', '<20 min', 'Comfort Food'],
    ingredients: [
      { item: 'Bread slices', amount: '2 slices (sourdough or white)' },
      { item: 'Butter', amount: '2 tbsp, softened' },
      { item: 'Cheese', amount: '2-3 slices (cheddar, american, or your favorite)' },
    ],
    steps: [
      { title: 'Prep bread', instructions: 'Butter one side of each bread slice. Place cheese between unbuttered sides.', timerMinutes: null },
      { title: 'Heat pan', instructions: 'Heat a skillet or griddle over medium-low heat.', timerMinutes: null },
      { title: 'Cook first side', instructions: 'Place sandwich in pan, buttered side down. Cook for 3-4 minutes until golden brown.', timerMinutes: null },
      { title: 'Flip and finish', instructions: 'Flip sandwich carefully. Cook for another 3-4 minutes until second side is golden and cheese is melted.', timerMinutes: null },
      { title: 'Serve', instructions: 'Remove from pan and let rest 1 minute. Cut diagonally and serve hot.', timerMinutes: null },
    ],
    creator: { name: 'Roux Test Kitchen', id: 'roux-team' },
    stats: {
      cooks: 3421,
      likes: 2678,
      favorites: 567,
      avgRating: 4.9,
      ratingsCount: 1234,
    },
  },
  {
    id: 'seed-9',
    title: 'Spicy Ramen Upgrade',
    description: 'Elevate instant ramen with eggs, vegetables, and a spicy kick. Ready in under 10 minutes.',
    image: '/assets/spicy-ramen-upgrade.jpg',
    difficulty: 'Easy',
    coinReward: 30, // Easy = 30 coins
    timeMinutes: 8,
    servings: 1,
    tags: ['Quick', '<20 min', 'Asian', 'Spicy'],
    ingredients: [
      { item: 'Instant ramen', amount: '1 package' },
      { item: 'Egg', amount: '1' },
      { item: 'Green onions', amount: '2, sliced' },
      { item: 'Sesame oil', amount: '1 tsp' },
      { item: 'Sriracha', amount: '1 tsp (or to taste)' },
      { item: 'Soy sauce', amount: '1/2 tsp' },
    ],
    steps: [
      { title: 'Boil water', instructions: 'Bring 2 cups of water to a boil in a small pot.', timerMinutes: null },
      { title: 'Cook ramen', instructions: 'Add ramen noodles and cook for 2 minutes. Add flavor packet.', timerMinutes: 2 },
      { title: 'Add egg', instructions: 'Crack egg into the pot. Let it poach for 2-3 minutes until white is set.', timerMinutes: 3 },
      { title: 'Finish', instructions: 'Remove from heat. Stir in sesame oil, sriracha, and soy sauce. Top with green onions.', timerMinutes: null },
    ],
    creator: { name: 'Roux Test Kitchen', id: 'roux-team' },
    stats: {
      cooks: 2134,
      likes: 1678,
      favorites: 389,
      avgRating: 4.5,
      ratingsCount: 678,
    },
  },
  {
    id: 'seed-10',
    title: 'Sheet-Pan Sausage & Veggies',
    description: 'Complete meal on one pan. Sausage and colorful vegetables roasted to perfection.',
    image: '/assets/sheet-pan-suasage-veggies.jpg',
    difficulty: 'Easy',
    coinReward: 30, // Easy = 30 coins
    timeMinutes: 30,
    servings: 4,
    tags: ['One-Pan', '<30 min', 'High Protein', 'Dinner'],
    ingredients: [
      { item: 'Italian sausage', amount: '1 lb, sliced' },
      { item: 'Bell peppers', amount: '2, cut into chunks' },
      { item: 'Zucchini', amount: '2 medium, sliced' },
      { item: 'Red onion', amount: '1, cut into wedges' },
      { item: 'Olive oil', amount: '3 tbsp' },
      { item: 'Italian seasoning', amount: '1 tbsp' },
      { item: 'Salt and pepper', amount: 'to taste' },
    ],
    steps: [
      { title: 'Preheat oven', instructions: 'Preheat oven to 400°F. Line a large baking sheet with parchment paper.', timerMinutes: null },
      { title: 'Prep vegetables', instructions: 'Cut all vegetables into uniform pieces. Slice sausage into rounds.', timerMinutes: null },
      { title: 'Season', instructions: 'Toss everything with olive oil, Italian seasoning, salt, and pepper. Spread in single layer.', timerMinutes: null },
      { title: 'Roast', instructions: 'Bake for 25-30 minutes, tossing halfway, until sausage is cooked and vegetables are tender.', timerMinutes: 25 },
      { title: 'Serve', instructions: 'Serve hot directly from the pan or transfer to plates.', timerMinutes: null },
    ],
    creator: { name: 'Roux Test Kitchen', id: 'roux-team' },
    stats: {
      cooks: 1876,
      likes: 1345,
      favorites: 278,
      avgRating: 4.6,
      ratingsCount: 623,
    },
  },
  // Continuing with remaining 20 recipes...
  {
    id: 'seed-11',
    title: 'Simple Fried Rice',
    description: 'Easy fried rice with eggs and vegetables. Better than takeout and ready in 15 minutes.',
    image: '/assets/simplefriedrice.jpg',
    difficulty: 'Easy',
    coinReward: 30, // Easy = 30 coins
    timeMinutes: 15,
    servings: 3,
    tags: ['Quick', '<20 min', 'Asian', 'Vegetarian Option'],
    ingredients: [
      { item: 'Cooked rice', amount: '3 cups, day-old preferred' },
      { item: 'Eggs', amount: '2, beaten' },
      { item: 'Soy sauce', amount: '2 tbsp' },
      { item: 'Peas', amount: '1/2 cup, frozen' },
      { item: 'Carrots', amount: '1/2 cup, diced' },
      { item: 'Green onions', amount: '3, sliced' },
      { item: 'Sesame oil', amount: '1 tsp' },
    ],
    steps: [
      { title: 'Scramble eggs', instructions: 'Heat oil in large pan or wok. Scramble eggs, then remove and set aside.', timerMinutes: null },
      { title: 'Cook vegetables', instructions: 'Add carrots and peas to pan. Stir-fry for 2-3 minutes until tender.', timerMinutes: 3 },
      { title: 'Add rice', instructions: 'Add cooked rice, breaking up any clumps. Stir-fry for 3-4 minutes.', timerMinutes: 4 },
      { title: 'Combine', instructions: 'Add eggs back in. Drizzle with soy sauce and sesame oil. Toss everything together.', timerMinutes: null },
      { title: 'Finish', instructions: 'Stir in green onions. Serve immediately.', timerMinutes: null },
    ],
    creator: { name: 'Roux Test Kitchen', id: 'roux-team' },
    stats: {
      cooks: 2456,
      likes: 1890,
      favorites: 412,
      avgRating: 4.7,
      ratingsCount: 856,
    },
  },
  {
    id: 'seed-12',
    title: 'Baked Ziti',
    description: 'Classic Italian casserole with pasta, marinara sauce, and lots of cheese. Comfort food perfection.',
    image: '/assets/bakedziti.jpg',
    difficulty: 'Medium',
    coinReward: 50, // Medium = 50 coins
    timeMinutes: 45,
    servings: 6,
    tags: ['Vegetarian Option', 'Comfort Food', 'Italian', 'Casserole'],
    ingredients: [
      { item: 'Ziti pasta', amount: '1 lb' },
      { item: 'Marinara sauce', amount: '24 oz jar' },
      { item: 'Ricotta cheese', amount: '15 oz' },
      { item: 'Mozzarella cheese', amount: '2 cups, shredded' },
      { item: 'Parmesan cheese', amount: '1/2 cup, grated' },
      { item: 'Egg', amount: '1' },
      { item: 'Italian seasoning', amount: '1 tbsp' },
    ],
    steps: [
      { title: 'Cook pasta', instructions: 'Preheat oven to 375°F. Cook pasta 2 minutes less than package directions. Drain.', timerMinutes: null },
      { title: 'Mix ricotta', instructions: 'In a bowl, mix ricotta, egg, parmesan, and Italian seasoning.', timerMinutes: null },
      { title: 'Layer', instructions: 'In a 9x13 baking dish, layer half the pasta, half the sauce, all ricotta mixture, remaining pasta, remaining sauce.', timerMinutes: null },
      { title: 'Top and bake', instructions: 'Top with mozzarella cheese. Cover with foil and bake for 25 minutes.', timerMinutes: 25 },
      { title: 'Brown', instructions: 'Remove foil and bake 5-10 more minutes until cheese is bubbly and golden.', timerMinutes: 8 },
      { title: 'Rest', instructions: 'Let rest 10 minutes before serving.', timerMinutes: null },
    ],
    creator: { name: 'Roux Test Kitchen', id: 'roux-team' },
    stats: {
      cooks: 2341,
      likes: 1765,
      favorites: 398,
      avgRating: 4.8,
      ratingsCount: 923,
    },
  },
  // Adding more recipes... (continuing with remaining 18)
  {
    id: 'seed-13',
    title: 'Pan-Seared Chicken Thighs',
    description: 'Crispy, golden chicken thighs with perfectly rendered skin. Simple technique, incredible results.',
    image: '/assets/pan-seared-chicken-thighs.webp',
    difficulty: 'Medium',
    coinReward: 50, // Medium = 50 coins
    timeMinutes: 25,
    servings: 4,
    tags: ['Chicken', 'High Protein', '<30 min'],
    ingredients: [
      { item: 'Chicken thighs', amount: '6 pieces, bone-in, skin-on' },
      { item: 'Salt and pepper', amount: 'to taste' },
      { item: 'Olive oil', amount: '1 tbsp' },
      { item: 'Fresh thyme', amount: '3 sprigs' },
    ],
    steps: [
      { title: 'Season chicken', instructions: 'Pat chicken completely dry. Season generously with salt and pepper on both sides.', timerMinutes: null },
      { title: 'Heat pan', instructions: 'Heat olive oil in a large skillet over medium-high heat until hot.', timerMinutes: null },
      { title: 'Sear skin-side', instructions: 'Place chicken skin-side down. Cook for 6-8 minutes without moving until skin is golden and crispy.', timerMinutes: 7 },
      { title: 'Flip and finish', instructions: 'Flip chicken. Add thyme. Cook for another 6-8 minutes until internal temp reaches 165°F.', timerMinutes: 7 },
      { title: 'Rest', instructions: 'Remove from pan and rest 5 minutes before serving.', timerMinutes: null },
    ],
    creator: { name: 'Roux Test Kitchen', id: 'roux-team' },
    stats: {
      cooks: 2134,
      likes: 1567,
      favorites: 323,
      avgRating: 4.7,
      ratingsCount: 712,
    },
  },
]

/**
 * Generate stable random coin value for a recipe based on its ID and difficulty
 * Uses recipe ID as seed to ensure the same recipe always gets the same value
 * Difficulty ranges:
 *   Easy: 20-40
 *   Medium: 40-70
 *   Hard: 70-110
 */
function generateRecipeCoinValue(recipeId, difficulty) {
  // Use recipe ID as seed to generate stable "random" number
  let hash = 0
  for (let i = 0; i < recipeId.length; i++) {
    hash = ((hash << 5) - hash) + recipeId.charCodeAt(i)
    hash = hash & hash // Convert to 32bit integer
  }
  const seed = Math.abs(hash)
  
  // Generate stable random within difficulty range
  const difficultyLower = (difficulty || 'Medium').toLowerCase()
  let min, max
  if (difficultyLower === 'easy') {
    min = 20
    max = 40
  } else if (difficultyLower === 'medium') {
    min = 40
    max = 70
  } else if (difficultyLower === 'hard') {
    min = 70
    max = 110
  } else {
    // Default to Medium range
    min = 40
    max = 70
  }
  
  const range = max - min + 1
  const random = (seed % range) + min
  
  return random
}

/**
 * Ensure a recipe has a coinValue assigned (generates one if missing)
 * Uses difficulty if available, otherwise defaults to Medium range
 */
function ensureRecipeCoinValue(recipe) {
  if (recipe.coinValue === undefined || recipe.coinValue === null) {
    // Generate based on difficulty, or use coinReward if available
    if (recipe.coinReward) {
      recipe.coinValue = recipe.coinReward
    } else {
      recipe.coinValue = generateRecipeCoinValue(recipe.id, recipe.difficulty)
    }
  }
  return recipe
}

// Helper functions
export function getRecipeById(id) {
  const recipe = seedRecipes.find(recipe => recipe.id === id) || null
  return recipe ? ensureRecipeCoinValue({ ...recipe }) : null
}


export function getAllRecipes() {
  // Return recipes with coinValue ensured for each
  return seedRecipes.map(recipe => ensureRecipeCoinValue({ ...recipe }))
}

/**
 * Get recipe of the day - stable for the entire day
 * Stores the selected recipe ID in localStorage with today's date as key
 */
export function getDailyRecipeId() {
  const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD
  const storageKey = `dailyRecipe_${today}`
  
  let dailyId = localStorage.getItem(storageKey)
  
  if (!dailyId) {
    // Pick random recipe for today
    const randomIndex = Math.floor(Math.random() * seedRecipes.length)
    dailyId = seedRecipes[randomIndex].id
    localStorage.setItem(storageKey, dailyId)
  }
  
  return dailyId
}

export function getDailyRecipe() {
  const dailyId = getDailyRecipeId()
  return getRecipeById(dailyId)
}

/**
 * Track recipe completions in localStorage
 */
const COMPLETIONS_KEY = 'recipe_completions'

export function getRecipeCompletions(recipeId) {
  const completions = JSON.parse(localStorage.getItem(COMPLETIONS_KEY) || '{}')
  return completions[recipeId] || 0
}

export function incrementRecipeCompletion(recipeId) {
  const completions = JSON.parse(localStorage.getItem(COMPLETIONS_KEY) || '{}')
  completions[recipeId] = (completions[recipeId] || 0) + 1
  localStorage.setItem(COMPLETIONS_KEY, JSON.stringify(completions))
  return completions[recipeId]
}

