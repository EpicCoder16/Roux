import { Request, Response } from 'express'
import { buyFromShop } from '../services/shopService'
import { ShopItem } from '../models/enums'

export const shopController = {
  buy: (req: Request, res: Response) => {
    try {
      const userUUID = req.userUUID
      if (!userUUID) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const { item } = req.body

      if (!item) {
        return res.status(400).json({ error: 'Item is required' })
      }

      // Validate item is a valid ShopItem
      if (!Object.values(ShopItem).includes(item)) {
        return res.status(400).json({ error: 'Invalid shop item' })
      }

      const newBalance = buyFromShop(userUUID, item as ShopItem)

      if (newBalance === -1) {
        return res.status(400).json({ error: 'Insufficient coins or invalid item' })
      }

      res.json({ success: true, newBalance })
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Purchase failed' })
    }
  }
}
