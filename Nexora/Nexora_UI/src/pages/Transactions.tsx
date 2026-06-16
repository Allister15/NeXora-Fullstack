import { useEffect, useState } from "react"

import { toast } from "sonner"

import MainLayout from "../layouts/MainLayout"
import PageWrapper from "../components/PageWrapper"

import {
  ReceiptText,
  Search,
  Plus,
} from "lucide-react"

import {
  createSale,
  getSales,
} from "../services/salesService"

import {
  getProducts,
} from "../services/productService"

import { localISODate } from "../utils/localDate"

export default function Transactions() {

  const [open, setOpen] =
    useState(false)

  const [transactions, setTransactions] =
    useState<any[]>([])

  const [products, setProducts] =
    useState<any[]>([])

  const [selectedProductId, setSelectedProductId] =
    useState("")

  const [quantity, setQuantity] =
    useState("1")

  const [search, setSearch] =
    useState("")

  async function fetchSales() {

    try {

      const result =
        await getSales()

      setTransactions(result.data)

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to fetch sales"
      )
    }
  }

  async function fetchProducts() {

    try {

      const result =
        await getProducts()

      setProducts(result.data)

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to fetch products"
      )
    }
  }

  useEffect(() => {

    fetchSales()

    fetchProducts()

  }, [])

  async function handleAddSale() {

    try {

      const selectedProduct =
        products.find(
          (product: any) =>
            product.id ===
            selectedProductId
        )

      if (!selectedProduct) {

        toast.error(
          "Please select a product"
        )

        return
      }

      const result =
        await createSale({
          // Use the user's LOCAL calendar date, not UTC. `toISOString()` would
          // shift this 8 hours behind in Asia/Manila, dropping early-morning
          // sales into yesterday's bucket (Bug 2 in the audit).
          transactionDate: localISODate(),

          productId:
            selectedProduct.id,

          quantity:
            Number(quantity),

          sellingPrice:
            selectedProduct.sellingPrice,
        })

      setTransactions([
        result.data,
        ...transactions,
      ])

      toast.success(
        "Sale completed!"
      )

      setOpen(false)

      setSelectedProductId("")

      setQuantity("1")

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to create sale"
      )
    }
  }

  return (

    <MainLayout>

      <PageWrapper>

        {/* Header */}
        <div className="mb-5">

          <div className="bg-white dark:bg-[#081028]/70 backdrop-blur-xl border border-black/10 dark:border-cyan-500/10 rounded-2xl p-5 flex items-center justify-between">

            <div>

              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                Transactions
              </h1>

              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                Track your financial activity
              </p>

            </div>

            <div className="w-12 h-12 rounded-full bg-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.7)] flex items-center justify-center">

              <ReceiptText
                size={22}
                className="text-slate-900 dark:text-white"
              />

            </div>

          </div>

        </div>

        {/* Actions */}
        <div className="flex flex-col md:flex-row gap-4 justify-between mb-5">

          {/* Search */}
          <div className="relative">

            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 rounded-2xl pl-11 pr-4 py-3 text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-500 w-[260px]"
            />

          </div>

          {/* Add Button */}
          <button
            onClick={() =>
              setOpen(true)
            }
            className="bg-cyan-500 hover:bg-cyan-400 transition-all rounded-2xl px-5 py-3 text-sm font-medium flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.5)]"
          >

            <Plus size={18} />

            Create Sale

          </button>

        </div>

        {/* Table — horizontal scroll on small screens (themed thin scrollbar). */}
        <div className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 rounded-2xl backdrop-blur-xl overflow-x-auto [scrollbar-width:thin] [scrollbar-color:rgb(6_182_212_/_0.4)_transparent] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-cyan-500/40 hover:[&::-webkit-scrollbar-thumb]:bg-cyan-500/60">

          <table className="w-full min-w-[640px]">

            <thead className="border-b border-black/10 dark:border-cyan-500/10">

              <tr className="text-slate-500 dark:text-slate-400 text-sm">

                <th className="text-left p-4">
                  Product
                </th>

                <th className="text-left p-4">
                  Quantity
                </th>

                <th className="text-left p-4">
                  Revenue
                </th>

                <th className="text-left p-4">
                  Profit
                </th>

                <th className="text-left p-4">
                  Date
                </th>

              </tr>

            </thead>

            <tbody>

              {transactions
                .filter((transaction: any) =>
                  transaction.productName
                    ?.toLowerCase()
                    .includes(
                      search.toLowerCase()
                    )
                )
                .map((transaction: any) => (

                  <tr
                    key={transaction.id}
                    className="border-b border-black/5 dark:border-white/5 hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                  >

                    <td className="p-4 text-slate-900 dark:text-white font-medium">

                      {transaction.productName}

                    </td>

                    <td className="p-4 text-slate-600 dark:text-slate-300">

                      {transaction.quantity}

                    </td>

                    <td className="p-4 text-cyan-600 dark:text-cyan-400 font-medium">

                      ₱
                      {transaction.revenue}

                    </td>

                    <td className="p-4 text-emerald-600 dark:text-emerald-400 font-medium">

                      ₱
                      {transaction.profit}

                    </td>

                    <td className="p-4 text-slate-500 dark:text-slate-400 text-sm">

                      {transaction.transactionDate}

                    </td>

                  </tr>

                ))}

            </tbody>

          </table>

        </div>

        {/* Modal */}
        {open && (

          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50">

            <div className="w-[400px] bg-white dark:bg-[#081028]/95 border border-black/10 dark:border-cyan-500/10 rounded-3xl p-6 backdrop-blur-2xl shadow-[0_0_40px_rgba(6,182,212,0.15)]">

              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-5">
                Create Sale
              </h2>

              <div className="flex flex-col gap-4">

                <select
                  value={selectedProductId}
                  onChange={(e) =>
                    setSelectedProductId(
                      e.target.value
                    )
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-slate-900 dark:text-white [&>option]:bg-white [&>option]:text-slate-900"
                >

                  <option value="">
                    Select Product
                  </option>

                  {products.map(
                    (product: any) => (

                      <option
                        key={product.id}
                        value={product.id}
                      >

                        {product.name}

                      </option>
                    )
                  )}

                </select>

                <input
                  type="number"
                  placeholder="Quantity"
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      e.target.value
                    )
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-500"
                />

              </div>

              <div className="flex gap-3 mt-6">

                <button
                  onClick={handleAddSale}
                  className="flex-1 bg-cyan-500 hover:bg-cyan-400 transition-all rounded-2xl py-3 font-medium shadow-[0_0_20px_rgba(6,182,212,0.5)]"
                >

                  Complete Sale

                </button>

                <button
                  onClick={() =>
                    setOpen(false)
                  }
                  className="flex-1 bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 hover:bg-black/10 dark:hover:bg-white/10 transition-all rounded-2xl py-3 font-medium"
                >

                  Cancel

                </button>

              </div>

            </div>

          </div>

        )}

      </PageWrapper>

    </MainLayout>
  )
}