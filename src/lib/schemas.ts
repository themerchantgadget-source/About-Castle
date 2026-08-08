import { z } from 'zod'

export const ProductVariantSchema = z.object({
  sku: z.string(),
  storage: z.string(),
  price: z.number()
})

export const ProductSchema = z.object({
  id: z.string(),
  title: z.string(),
  tagline: z.string(),
  basePrice: z.number(),
  image: z.string(),
  variants: z.array(ProductVariantSchema)
})

export const AccessorySchema = z.object({
  id: z.string(),
  title: z.string(),
  price: z.number(),
  image: z.string().optional()
})

export const CarrierSchema = z.object({
  id: z.string(),
  name: z.string(),
  deal: z.string().optional()
})

export const ApiResponseSchema = z.object({
  version: z.string(),
  products: z.array(ProductSchema),
  accessories: z.array(AccessorySchema),
  carriers: z.array(CarrierSchema)
})

// Store schemas for validation of persisted state
export const CartItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  sku: z.string(),
  price: z.number(),
  qty: z.number()
})

export const SelectionSchema = z.object({
  productId: z.string(),
  sku: z.string(),
  storage: z.string()
})

export const StoreStateSchema = z.object({
  cart: z.array(CartItemSchema),
  selection: SelectionSchema.nullable()
})

export type ApiResponse = z.infer<typeof ApiResponseSchema>
export type Product = z.infer<typeof ProductSchema>
export type CartItem = z.infer<typeof CartItemSchema>
