// Data layer abstraction for recipes
// Currently uses localStorage for persistence, but structured to easily swap with a real backend

export interface RecipeIngredient {
  item: string
  amount?: string // Optional amount
}

export interface RecipeStep {
  title?: string // Optional step title
  instructions: string
  timerMinutes?: number // Optional timer
}

export interface Recipe {
  id: string
  title: string
  description?: string
  coverImageUrl?: string
  ingredients: RecipeIngredient[]
  steps: RecipeStep[]
  tags?: string[]
  authorId: string // User who created the recipe
  authorName: string
  createdAt: string // ISO timestamp
  updatedAt?: string // ISO timestamp
  coinValue?: number // Stable coin reward (generated once on creation)
  difficulty?: string // Easy, Medium, Hard
}

export interface CreateRecipeInput {
  title: string
  description?: string
  coverImageUrl?: string
  ingredients: RecipeIngredient[]
  steps: RecipeStep[]
  tags?: string[]
  authorId: string
  authorName: string
  difficulty?: string // Easy, Medium, Hard
}

export interface UpdateRecipeInput {
  title?: string
  description?: string
  coverImageUrl?: string
  ingredients?: RecipeIngredient[]
  steps?: RecipeStep[]
  tags?: string[]
}

const STORAGE_KEY = 'roux_recipes'

// Generate a simple UUID-like ID
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Generate stable coinValue for a recipe based on difficulty
 * Uses recipe ID as seed for stability
 * Easy: 20-40, Medium: 40-70, Hard: 70-110
 */
function generateCoinValue(recipeId: string, difficulty?: string): number {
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
  
  // Use seed to generate number in range
  const range = max - min + 1
  const random = (seed % range) + min
  return random
}

// Load recipes from localStorage
function loadRecipes(): Recipe[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error('Error loading recipes from localStorage:', error)
    return []
  }
}

// Save recipes to localStorage
function saveRecipes(recipes: Recipe[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes))
  } catch (error) {
    console.error('Error saving recipes to localStorage:', error)
  }
}

// List all recipes
export function listRecipes(): Recipe[] {
  const recipes = loadRecipes()
  // Return newest first
  return recipes.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

// Get a single recipe by ID
export function getRecipe(id: string): Recipe | null {
  const recipes = loadRecipes()
  const recipe = recipes.find(r => r.id === id) || null
  
  // If recipe exists but doesn't have coinValue, generate and save it (migration)
  if (recipe && (recipe.coinValue === undefined || recipe.coinValue === null)) {
    recipe.coinValue = generateCoinValue(recipe.id, recipe.difficulty)
    const allRecipes = loadRecipes()
    const index = allRecipes.findIndex(r => r.id === id)
    if (index !== -1) {
      allRecipes[index] = recipe
      saveRecipes(allRecipes)
    }
  }
  
  return recipe
}

// Create a new recipe
export function createRecipe(input: CreateRecipeInput): Recipe {
  const recipes = loadRecipes()
  const now = new Date().toISOString()
  const recipeId = generateId()
  
  // Generate stable coinValue once on creation
  const coinValue = generateCoinValue(recipeId, input.difficulty)
  
  const recipe: Recipe = {
    id: recipeId,
    title: input.title,
    description: input.description,
    coverImageUrl: input.coverImageUrl,
    ingredients: input.ingredients,
    steps: input.steps,
    tags: input.tags || [],
    authorId: input.authorId,
    authorName: input.authorName,
    createdAt: now,
    updatedAt: now,
    coinValue: coinValue, // Store stable coinValue
    difficulty: input.difficulty,
  }
  
  recipes.push(recipe)
  saveRecipes(recipes)
  return recipe
}

// Update an existing recipe
export function updateRecipe(id: string, patch: UpdateRecipeInput): Recipe | null {
  const recipes = loadRecipes()
  const index = recipes.findIndex(r => r.id === id)
  
  if (index === -1) {
    return null
  }
  
  const updated: Recipe = {
    ...recipes[index],
    ...patch,
    updatedAt: new Date().toISOString(),
  }
  
  recipes[index] = updated
  saveRecipes(recipes)
  return updated
}

// Delete a recipe
export function deleteRecipe(id: string): boolean {
  const recipes = loadRecipes()
  const index = recipes.findIndex(r => r.id === id)
  
  if (index === -1) {
    return false
  }
  
  recipes.splice(index, 1)
  saveRecipes(recipes)
  return true
}

// Get recipes by author
export function getRecipesByAuthor(authorId: string): Recipe[] {
  const recipes = loadRecipes()
  return recipes
    .filter(r => r.authorId === authorId)
    .sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
}
