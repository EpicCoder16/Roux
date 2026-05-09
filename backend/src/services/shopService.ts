import { userDB } from '../db/database'
import { ShopItem, SHOP_ITEM_COSTS } from '../models/enums'

/**
 * Buy an item from the shop
 * Returns new balance if successful, -1 if insufficient coins or invalid item
 */
export function buyFromShop(userUUID: string, item: ShopItem): number {
  const user = userDB.getByUUID(userUUID)
  if (!user) return -1

  // Check if item exists
  if (!Object.values(ShopItem).includes(item)) {
    return -1
  }

  const cost = SHOP_ITEM_COSTS[item]
  
  // Check if user has enough coins
  if (user.coins < cost) {
    return -1
  }

  // Deduct coins
  user.coins -= cost

  // Add to inventory
  if (!user.inventory[item]) {
    user.inventory[item] = 0
  }
  user.inventory[item] += 1

  // Update user
  userDB.update(user)

  return user.coins
}
