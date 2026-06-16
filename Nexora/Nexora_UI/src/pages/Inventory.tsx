import { useEffect, useState } from "react"

import { toast } from "sonner"

import MainLayout from "../layouts/MainLayout"
import PageWrapper from "../components/PageWrapper"

import {
  getProducts,
  createProduct,
  deleteProduct,
  updateProduct,
  restockProduct,
} from "../services/productService"

import {
  Package,
  Pencil,
  Trash2,
  Search,
  Plus,
  PackagePlus,
} from "lucide-react"

export default function Inventory() {

  const [open, setOpen] =
    useState(false)

  const [editingId, setEditingId] =
    useState<string | null>(null)

  const [products, setProducts] =
    useState<any[]>([])

  const [name, setName] =
    useState("")

  const [stock, setStock] =
    useState("")

  const [costPrice, setCostPrice] =
    useState("")

  const [sellingPrice, setSellingPrice] =
    useState("")

  const [search, setSearch] =
    useState("")

  const [restockId, setRestockId] =
    useState<string | null>(null)

  const [restockQty, setRestockQty] =
    useState("")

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

    fetchProducts()

  }, [])

  async function handleAddProduct() {

    try {

      if (editingId) {

        const result =
          await updateProduct(
            editingId,
            {
              name,

              sku:
                name
                  .toUpperCase()
                  .replace(/\s+/g, "-"),

              costPrice:
                Number(costPrice),

              sellingPrice:
                Number(sellingPrice),

              quantity:
                Number(stock),

              minimumThreshold: 5,

              category: "General",

              description:
                `${name} product`,
            }
          )

        const updatedProducts =
          products.map(
            (product: any) =>

              product.id === editingId
                ? result.data
                : product
          )

        setProducts(
          updatedProducts
        )

        toast.success(
          "Product updated!"
        )

      } else {

        const result =
          await createProduct({
            name,

            sku:
              name
                .toUpperCase()
                .replace(/\s+/g, "-"),

            costPrice:
              Number(costPrice),

            sellingPrice:
              Number(sellingPrice),

            quantity:
              Number(stock),

            minimumThreshold: 5,

            category: "General",

            description:
              `${name} product`,
          })

        setProducts([
          ...products,
          result.data,
        ])

        toast.success(
          "Product added!"
        )
      }

      setOpen(false)

      setEditingId(null)

      setName("")
      setStock("")
      setCostPrice("")
      setSellingPrice("")

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to save product"
      )
    }
  }

  async function handleDelete(
    id: string
  ) {

    try {

      await deleteProduct(id)

      const updated =
        products.filter(
          (product: any) =>
            product.id !== id
        )

      setProducts(updated)

      toast.success(
        "Product deleted!"
      )

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to delete product"
      )
    }
  }

  function handleEdit(
    product: any
  ) {

    setEditingId(product.id)

    setName(product.name)

    setStock(
      String(product.quantity)
    )

    setCostPrice(
      String(product.costPrice)
    )

    setSellingPrice(
      String(product.sellingPrice)
    )

    setOpen(true)
  }

  function openRestock(
    product: any
  ) {

    setRestockId(product.id)

    setRestockQty("")
  }

  async function handleRestock() {

    if (!restockId) return

    const quantity = Number(restockQty)

    if (
      restockQty === "" ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {

      toast.error(
        "Restock quantity must be a whole number of at least 1"
      )

      return
    }

    try {

      const result =
        await restockProduct(
          restockId,
          quantity
        )

      const updatedProducts =
        products.map(
          (product: any) =>

            product.id === restockId
              ? result.data
              : product
        )

      setProducts(updatedProducts)

      toast.success("Stock increased!")

      setRestockId(null)

      setRestockQty("")

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to restock product"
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

                Inventory

              </h1>

              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">

                Manage your products

              </p>

            </div>

            <div className="w-12 h-12 rounded-full bg-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.7)] flex items-center justify-center">

              <Package
                size={22}
                className="text-slate-900 dark:text-white"
              />

            </div>

          </div>

        </div>

        {/* Top Actions */}
        <div className="flex flex-col md:flex-row gap-4 justify-between mb-5">

          {/* Search */}
          <div className="relative">

            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              placeholder="Search products..."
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
            onClick={() => {

              setEditingId(null)

              setName("")
              setStock("")
              setCostPrice("")
              setSellingPrice("")

              setOpen(true)
            }}
            className="bg-cyan-500 hover:bg-cyan-400 transition-all rounded-2xl px-5 py-3 text-sm font-medium flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.5)]"
          >

            <Plus size={18} />

            Add Product

          </button>

        </div>

        {/* Table — horizontal scroll on small screens so every column (incl.
            Actions) stays reachable. Themed thin scrollbar (light + dark). */}
        <div className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 rounded-2xl backdrop-blur-xl overflow-x-auto [scrollbar-width:thin] [scrollbar-color:rgb(6_182_212_/_0.4)_transparent] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-cyan-500/40 hover:[&::-webkit-scrollbar-thumb]:bg-cyan-500/60">

          <table className="w-full min-w-[680px]">

            <thead className="border-b border-black/10 dark:border-cyan-500/10">

              <tr className="text-slate-500 dark:text-slate-400 text-sm">

                <th className="text-left p-4">
                  Product
                </th>

                <th className="text-left p-4">
                  Stock
                </th>

                <th className="text-left p-4">
                  Cost
                </th>

                <th className="text-left p-4">
                  Selling
                </th>

                <th className="text-left p-4">
                  Actions
                </th>

              </tr>

            </thead>

            <tbody>

              {products
                .filter((product: any) =>
                  product.name
                    ?.toLowerCase()
                    .includes(
                      search.toLowerCase()
                    )
                )
                .map((product: any) => (

                  <tr
                    key={product.id}
                    className="border-b border-black/5 dark:border-white/5 hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                  >

                    <td className="p-4 text-slate-900 dark:text-white font-medium">

                      {product.name}

                    </td>

                    <td className="p-4">

                      <div className="flex items-center gap-3">

                        <span className="text-slate-600 dark:text-slate-300">

                          {product.quantity}

                        </span>

                        {product.quantity <=
                          product.minimumThreshold && (

                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">

                            Low Stock

                          </span>
                        )}

                      </div>

                    </td>

                    <td className="p-4 text-slate-600 dark:text-slate-300">

                      ₱{product.costPrice}

                    </td>

                    <td className="p-4 text-cyan-600 dark:text-cyan-400 font-medium">

                      ₱{product.sellingPrice}

                    </td>

                    <td className="p-4 flex gap-2">

                      <button
                        onClick={() =>
                          handleEdit(product)
                        }
                        className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center hover:bg-cyan-500/20 transition-all"
                      >

                        <Pencil
                          size={16}
                          className="text-cyan-600 dark:text-cyan-400"
                        />

                      </button>

                      <button
                        onClick={() =>
                          openRestock(product)
                        }
                        className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center hover:bg-emerald-500/20 transition-all"
                      >

                        <PackagePlus
                          size={16}
                          className="text-emerald-600 dark:text-emerald-400"
                        />

                      </button>

                      <button
                        onClick={() =>
                          handleDelete(
                            product.id
                          )
                        }
                        className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center hover:bg-red-500/20 transition-all"
                      >

                        <Trash2
                          size={16}
                          className="text-red-600 dark:text-red-400"
                        />

                      </button>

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

                {editingId
                  ? "Edit Product"
                  : "Add Product"}

              </h2>

              <div className="flex flex-col gap-4">

                <input
                  type="text"
                  placeholder="Product Name"
                  value={name}
                  onChange={(e) =>
                    setName(
                      e.target.value
                    )
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-500"
                />

                <input
                  type="number"
                  placeholder="Stock"
                  value={stock}
                  onChange={(e) =>
                    setStock(
                      e.target.value
                    )
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-500"
                />

                <input
                  type="number"
                  placeholder="Cost Price"
                  value={costPrice}
                  onChange={(e) =>
                    setCostPrice(
                      e.target.value
                    )
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-500"
                />

                <input
                  type="number"
                  placeholder="Selling Price"
                  value={sellingPrice}
                  onChange={(e) =>
                    setSellingPrice(
                      e.target.value
                    )
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-500"
                />

              </div>

              <div className="flex gap-3 mt-6">

                <button
                  onClick={handleAddProduct}
                  className="flex-1 bg-cyan-500 hover:bg-cyan-400 transition-all rounded-2xl py-3 font-medium shadow-[0_0_20px_rgba(6,182,212,0.5)]"
                >

                  {editingId
                    ? "Update"
                    : "Save"}

                </button>

                <button
                  onClick={() => {

                    setOpen(false)

                    setEditingId(null)
                  }}
                  className="flex-1 bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 hover:bg-black/10 dark:hover:bg-white/10 transition-all rounded-2xl py-3 font-medium"
                >

                  Cancel

                </button>

              </div>

            </div>

          </div>

        )}

        {/* Restock Modal */}
        {restockId && (

          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50">

            <div className="w-[400px] bg-white dark:bg-[#081028]/95 border border-black/10 dark:border-emerald-500/10 rounded-3xl p-6 backdrop-blur-2xl shadow-[0_0_40px_rgba(16,185,129,0.15)]">

              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">

                Restock Product

              </h2>

              <p className="text-slate-500 dark:text-slate-400 text-sm mb-5">

                {
                  products.find(
                    (product: any) =>
                      product.id === restockId
                  )?.name
                }

              </p>

              <input
                type="number"
                placeholder="Quantity to add"
                value={restockQty}
                onChange={(e) =>
                  setRestockQty(
                    e.target.value
                  )
                }
                className="w-full bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-500"
              />

              <div className="flex gap-3 mt-6">

                <button
                  onClick={handleRestock}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-400 transition-all rounded-2xl py-3 font-medium shadow-[0_0_20px_rgba(16,185,129,0.5)]"
                >

                  Add Stock

                </button>

                <button
                  onClick={() => {

                    setRestockId(null)

                    setRestockQty("")
                  }}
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