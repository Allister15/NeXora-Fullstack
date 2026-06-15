import { randomUUID } from "node:crypto"
import { prisma } from "../db/prisma.js"
import { Decimal, D, toNum, toLocalDate, parseLocalDate, HALF_UP } from "../shared/money.js"
import { ResourceNotFoundException, NexoraError } from "../shared/errors.js"
import { findProfileRow, toEngineProfile } from "../tax/tax.service.js"
import { computeTransactionTax, txNone } from "../tax/tax.engine.js"
import { createLowStockNotification } from "../notifications/notification.service.js"
import { sendLowStockEmail } from "../auth/email/emailService.js"

class ProductNotFoundException extends NexoraError {
  constructor(id: string) {
    super(`Product not found: ${id}`, "PRODUCT_NOT_FOUND")
  }
}
class InsufficientStockException extends NexoraError {
  constructor() {
    super("Sale quantity exceeds available inventory", "INSUFFICIENT_STOCK")
  }
}

type SaleRow = {
  id: string
  date: Date
  quantity: number
  revenue: Decimal
  profit: Decimal
  tax_amount: Decimal
  tax_rate_applied: Decimal
  product_id: string
  created_at: Date
  products: { id: string; name: string; sku: string }
}

export type SaleResponse = {
  id: string
  transactionDate: string
  productId: string
  productName: string
  productSku: string
  quantity: number
  sellingPrice: number
  revenue: number
  taxAmount: number
  taxRateApplied: number
  profit: number
  createdAt: Date
}

export type CreateSaleInput = {
  transactionDate: string
  productId: string
  quantity: number
  sellingPrice: number
}

function toResponse(sale: SaleRow, sellingPrice: Decimal): SaleResponse {
  return {
    id: sale.id,
    transactionDate: toLocalDate(sale.date),
    productId: sale.products.id,
    productName: sale.products.name,
    productSku: sale.products.sku,
    quantity: sale.quantity,
    sellingPrice: toNum(sellingPrice),
    revenue: toNum(sale.revenue),
    taxAmount: toNum(sale.tax_amount),
    taxRateApplied: toNum(sale.tax_rate_applied),
    profit: toNum(sale.profit),
    createdAt: sale.created_at,
  }
}

// Back-calculate per-unit price from stored revenue ÷ quantity.
function unitSellingPrice(sale: SaleRow): Decimal {
  if (sale.quantity === 0) return new Decimal(0)
  return D(sale.revenue).div(sale.quantity).toDecimalPlaces(4, HALF_UP)
}

export async function listSales(userId: string): Promise<SaleResponse[]> {
  const rows = (await prisma.transactions.findMany({
    where: { user_id: userId },
    orderBy: { date: "desc" },
    include: { products: { select: { id: true, name: true, sku: true } } },
  })) as unknown as SaleRow[]
  return rows.map((s) => toResponse(s, unitSellingPrice(s)))
}

export async function recordSale(userId: string, input: CreateSaleInput): Promise<SaleResponse> {
  const product = await prisma.products.findFirst({
    where: { id: input.productId, user_id: userId },
  })
  if (!product) throw new ProductNotFoundException(input.productId)

  if (input.quantity > product.quantity) throw new InsufficientStockException()

  const user = await prisma.users.findUnique({ where: { id: userId } })
  if (!user) throw new ResourceNotFoundException("User", userId)

  const sellingPrice = new Decimal(input.sellingPrice)
  const grossRevenue = sellingPrice.times(input.quantity)
  const costOfGoods = D(product.cost_price).times(input.quantity)

  // Resolve the tenant's transaction tax under their active profile (none if unset).
  const profileRow = await findProfileRow(userId)
  const tax = profileRow ? computeTransactionTax(toEngineProfile(profileRow), grossRevenue) : txNone(grossRevenue)

  const profit = tax.netAmount.minus(costOfGoods)
  const newQuantity = product.quantity - input.quantity

  // Persist sale, decrement stock, then create the low-stock notification — the
  // same synchronous Spring event chain, run sequentially (the Neon HTTP driver
  // has no interactive transactions; this matches the original effect/order).
  const now = new Date()
  const saved = (await prisma.transactions.create({
    data: {
      id: randomUUID(),
      created_at: now,
      updated_at: now,
      user_id: userId,
      product_id: product.id,
      quantity: input.quantity,
      revenue: grossRevenue,
      profit,
      tax_amount: tax.taxAmount,
      tax_rate_applied: tax.rateApplied,
      date: parseLocalDate(input.transactionDate),
    },
    include: { products: { select: { id: true, name: true, sku: true } } },
  })) as unknown as SaleRow

  await prisma.products.update({
    where: { id: product.id },
    data: { quantity: newQuantity, updated_at: new Date() },
  })

  if (newQuantity < product.minimum_threshold) {
    await createLowStockNotification(userId, product.name, newQuantity, product.minimum_threshold)
  }

  // Email the owner only when THIS sale pushed the product from OK → low (avoids
  // re-emailing on every subsequent sale of an already-low item). The email lists
  // every currently-low product, so one alert covers single or multiple items.
  const becameLow = product.quantity >= product.minimum_threshold && newQuantity < product.minimum_threshold
  if (becameLow) {
    try {
      const all = await prisma.products.findMany({ where: { user_id: userId } })
      const low = all
        .filter((p) => p.quantity < p.minimum_threshold)
        .map((p) => ({ name: p.name, sku: p.sku, quantity: p.quantity, threshold: p.minimum_threshold }))
      await sendLowStockEmail(user.email, low)
    } catch (err) {
      // Non-critical — never fail the sale because of a low-stock email.
      // eslint-disable-next-line no-console
      console.error("[EMAIL] low-stock email step failed:", err)
    }
  }

  return toResponse(saved, sellingPrice)
}
