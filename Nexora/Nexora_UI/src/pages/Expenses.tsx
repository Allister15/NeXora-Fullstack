import { useEffect, useState } from "react"

import { toast } from "sonner"

import MainLayout from "../layouts/MainLayout"
import PageWrapper from "../components/PageWrapper"

import {
  Wallet,
  Search,
  Plus,
} from "lucide-react"

import {
  createExpense,
  getExpenses,
} from "../services/expenseService"

import { localISODate } from "../utils/localDate"

export default function Expenses() {

  const [open, setOpen] =
    useState(false)

  const [expenses, setExpenses] =
    useState<any[]>([])

  const [title, setTitle] =
    useState("")

  const [category, setCategory] =
    useState("UTILITIES")

  const [amount, setAmount] =
    useState("")

  const [description, setDescription] =
    useState("")

  const [search, setSearch] =
    useState("")

  async function fetchExpenses() {

    try {

      const result =
        await getExpenses()

      setExpenses(result.data)

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to fetch expenses"
      )
    }
  }

  useEffect(() => {

    fetchExpenses()

  }, [])

  async function handleAddExpense() {

    try {

      const result =
        await createExpense({
          title,
          category,
          amount: Number(amount),

          // Local calendar date — see utils/localDate.ts. Avoids the UTC-offset
          // bug that would dump early-morning expenses into yesterday's bucket
          // and break the "Today" net-profit card.
          date: localISODate(),

          description,
        })

      setExpenses([
        result.data,
        ...expenses,
      ])

      toast.success(
        "Expense added!"
      )

      setOpen(false)

      setTitle("")
      setCategory("UTILITIES")
      setAmount("")
      setDescription("")

    } catch (err: any) {

      toast.error(
        err.message ||
        "Failed to create expense"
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
                Expenses
              </h1>

              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                Track your business expenses
              </p>

            </div>

            <div className="w-12 h-12 rounded-full bg-purple-400 shadow-[0_0_30px_rgba(168,85,247,0.7)] flex items-center justify-center">

              <Wallet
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
              placeholder="Search expenses..."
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
            className="bg-purple-500 hover:bg-purple-400 transition-all rounded-2xl px-5 py-3 text-sm font-medium flex items-center gap-2 shadow-[0_0_20px_rgba(168,85,247,0.5)]"
          >

            <Plus size={18} />

            Add Expense

          </button>

        </div>

        {/* Table — horizontal scroll on small screens (themed thin scrollbar). */}
        <div className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 rounded-2xl backdrop-blur-xl overflow-x-auto [scrollbar-width:thin] [scrollbar-color:rgb(6_182_212_/_0.4)_transparent] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-cyan-500/40 hover:[&::-webkit-scrollbar-thumb]:bg-cyan-500/60">

          <table className="w-full min-w-[640px]">

            <thead className="border-b border-black/10 dark:border-cyan-500/10">

              <tr className="text-slate-500 dark:text-slate-400 text-sm">

                <th className="text-left p-4">
                  Title
                </th>

                <th className="text-left p-4">
                  Category
                </th>

                <th className="text-left p-4">
                  Amount
                </th>

                <th className="text-left p-4">
                  Date
                </th>

              </tr>

            </thead>

            <tbody>

              {expenses
                .filter((expense: any) =>
                  expense.title
                    ?.toLowerCase()
                    .includes(
                      search.toLowerCase()
                    )
                )
                .map((expense: any) => (

                  <tr
                    key={expense.id}
                    className="border-b border-black/5 dark:border-white/5 hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                  >

                    <td className="p-4 text-slate-900 dark:text-white font-medium">

                      {expense.title}

                    </td>

                    <td className="p-4 text-purple-600 dark:text-purple-400 font-medium">

                      {expense.category}

                    </td>

                    <td className="p-4 text-red-600 dark:text-red-400 font-medium">

                      ₱{expense.amount}

                    </td>

                    <td className="p-4 text-slate-500 dark:text-slate-400 text-sm">

                      {expense.date}

                    </td>

                  </tr>

                ))}

            </tbody>

          </table>

        </div>

        {/* Modal */}
        {open && (

          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50">

            <div className="w-[400px] bg-white dark:bg-[#081028]/95 border border-black/10 dark:border-cyan-500/10 rounded-3xl p-6 backdrop-blur-2xl shadow-[0_0_40px_rgba(168,85,247,0.15)]">

              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-5">
                Add Expense
              </h2>

              <div className="flex flex-col gap-4">

                <input
                  type="text"
                  placeholder="Expense Title"
                  value={title}
                  onChange={(e) =>
                    setTitle(
                      e.target.value
                    )
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-500"
                />

                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(
                      e.target.value
                    )
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-slate-900 dark:text-white [&>option]:bg-white [&>option]:text-slate-900"
                >

                  <option value="UTILITIES">
                    UTILITIES
                  </option>

                  <option value="LOGISTICS">
                    LOGISTICS
                  </option>

                  <option value="SALARY">
                    SALARY
                  </option>

                  <option value="RENT">
                    RENT
                  </option>

                  <option value="MARKETING">
                    MARKETING
                  </option>

                  <option value="OTHERS">
                    OTHERS
                  </option>

                </select>

                <input
                  type="number"
                  placeholder="Amount"
                  value={amount}
                  onChange={(e) =>
                    setAmount(
                      e.target.value
                    )
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-500"
                />

                <textarea
                  placeholder="Description"
                  value={description}
                  onChange={(e) =>
                    setDescription(
                      e.target.value
                    )
                  }
                  className="bg-slate-100 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-500 min-h-[100px]"
                />

              </div>

              <div className="flex gap-3 mt-6">

                <button
                  onClick={handleAddExpense}
                  className="flex-1 bg-purple-500 hover:bg-purple-400 transition-all rounded-2xl py-3 font-medium shadow-[0_0_20px_rgba(168,85,247,0.5)]"
                >

                  Save Expense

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