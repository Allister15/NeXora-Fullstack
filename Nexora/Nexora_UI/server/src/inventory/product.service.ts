import { randomUUID } from "node:crypto"
import { prisma } from "../db/prisma.js"
import { Decimal, D, toNum } from "../shared/money.js"
import { ResourceNotFoundException, NexoraError } from "../shared/errors.js"

// Product domain errors (codes match the Spring exceptions).
class ProductNotFoundException extends NexoraError {
  constructor(id: string) {
    super(`Product not found: ${id}`, "PRODUCT_NOT_FOUND")
  }
}
class DuplicateSkuException extends NexoraError {
  constructor(sku: string) {
    super(`SKU already exists for this account: ${sku}`, "DUPLICATE_SKU")
  }
}
class ProductInUseException extends NexoraError {
  constructor() {
    super("This product has recorded sales and cannot be deleted", "PRODUCT_IN_USE")
  }
}

type ProductRow = {
  id: string
  name: string
  sku: string
  cost_price: Decimal
  selling_price: Decimal
  quantity: number
  minimum_threshold: number
  category: string | null
  description: string | null
  created_at: Date
  updated_at: Date
}

export type ProductResponse = {
  id: string
  name: string
  sku: string
  costPrice: number
  sellingPrice: number
  quantity: number
  minimumThreshold: number
  category: string | null
  description: string | null
  lowStock: boolean
  inventoryValue: number
  createdAt: Date
  updatedAt: Date
}

export type ProductInput = {
  name: string
  sku: string
  costPrice: number
  sellingPrice: number
  quantity: number
  minimumThreshold: number
  category?: string | null
  description?: string | null
}

function toResponse(p: ProductRow): ProductResponse {
  return {
    id: p.id,
    name: p.name,
    sku: p.sku,
    costPrice: toNum(p.cost_price),
    sellingPrice: toNum(p.selling_price),
    quantity: p.quantity,
    minimumThreshold: p.minimum_threshold,
    category: p.category,
    description: p.description,
    lowStock: p.quantity < p.minimum_threshold,
    inventoryValue: toNum(D(p.cost_price).times(p.quantity)),
    createdAt: p.created_at,
    updatedAt: p.updated_at,
  }
}

function normalizeSku(sku: string): string {
  return sku.trim().toUpperCase()
}
function trimToNull(v?: string | null): string | null {
  if (v === undefined || v === null) return null
  const t = v.trim()
  return t === "" ? null : t
}

async function findOwned(userId: string, productId: string): Promise<ProductRow> {
  const p = (await prisma.products.findFirst({
    where: { id: productId, user_id: userId },
  })) as unknown as ProductRow | null
  if (!p) throw new ProductNotFoundException(productId)
  return p
}

export async function listProducts(userId: string): Promise<ProductResponse[]> {
  const rows = (await prisma.products.findMany({ where: { user_id: userId } })) as unknown as ProductRow[]
  return rows.map(toResponse)
}

export async function getProduct(userId: string, productId: string): Promise<ProductResponse> {
  return toResponse(await findOwned(userId, productId))
}

export async function createProduct(userId: string, input: ProductInput): Promise<ProductResponse> {
  const sku = normalizeSku(input.sku)
  const dup = await prisma.products.findFirst({ where: { user_id: userId, sku } })
  if (dup) throw new DuplicateSkuException(sku)

  const user = await prisma.users.findUnique({ where: { id: userId } })
  if (!user) throw new ResourceNotFoundException("User", userId)

  const now = new Date()
  const created = (await prisma.products.create({
    data: {
      id: randomUUID(),
      created_at: now,
      updated_at: now,
      user_id: userId,
      name: input.name.trim(),
      sku,
      cost_price: new Decimal(input.costPrice),
      selling_price: new Decimal(input.sellingPrice),
      quantity: input.quantity,
      minimum_threshold: input.minimumThreshold,
      category: trimToNull(input.category),
      description: trimToNull(input.description),
    },
  })) as unknown as ProductRow
  return toResponse(created)
}

export async function updateProduct(
  userId: string,
  productId: string,
  input: ProductInput
): Promise<ProductResponse> {
  await findOwned(userId, productId)
  const sku = normalizeSku(input.sku)

  const dup = await prisma.products.findFirst({
    where: { user_id: userId, sku, id: { not: productId } },
  })
  if (dup) throw new DuplicateSkuException(sku)

  const updated = (await prisma.products.update({
    where: { id: productId },
    data: {
      name: input.name.trim(),
      sku,
      cost_price: new Decimal(input.costPrice),
      selling_price: new Decimal(input.sellingPrice),
      quantity: input.quantity,
      minimum_threshold: input.minimumThreshold,
      category: trimToNull(input.category),
      description: trimToNull(input.description),
      updated_at: new Date(),
    },
  })) as unknown as ProductRow
  return toResponse(updated)
}

export async function restockProduct(
  userId: string,
  productId: string,
  quantity: number
): Promise<ProductResponse> {
  const product = await findOwned(userId, productId)
  const updated = (await prisma.products.update({
    where: { id: productId },
    data: { quantity: product.quantity + quantity, updated_at: new Date() },
  })) as unknown as ProductRow
  return toResponse(updated)
}

export async function deleteProduct(userId: string, productId: string): Promise<void> {
  await findOwned(userId, productId)
  const usedBySale = await prisma.transactions.findFirst({ where: { product_id: productId } })
  if (usedBySale) throw new ProductInUseException()
  await prisma.products.delete({ where: { id: productId } })
}
