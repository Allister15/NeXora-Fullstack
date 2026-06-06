import { useEffect, useMemo, useRef, useState } from "react"

import { toast } from "sonner"

import {
  Camera,
  ImageIcon,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react"

import MainLayout from "../layouts/MainLayout"
import PageWrapper from "../components/PageWrapper"
import CamperRowCard from "../components/campers/CamperRowCard"
import BasketballIcon from "../components/icons/BasketballIcon"

import {
  createBatch,
  createCamper,
  deleteBatch,
  deleteCamper,
  listBatches,
  listCampers,
  toggleAward,
  updateCamper,
  type Award,
  type Batch,
  type Camper,
  type CreateCamperPayload,
  type SkillLevel,
} from "../services/campersService"

// Canonical vertical order: Advanced → Intermediate → Beginner.
const SKILL_ORDER: SkillLevel[] = ["ADVANCED", "INTERMEDIATE", "BEGINNER"]

const SECTION_META: Record<SkillLevel, { label: string; tone: string; ring: string }> = {
  ADVANCED: {
    label: "Advanced",
    tone: "text-emerald-600 dark:text-emerald-400",
    ring: "border-emerald-500/20 bg-emerald-500/5",
  },
  INTERMEDIATE: {
    label: "Intermediate",
    tone: "text-cyan-600 dark:text-cyan-400",
    ring: "border-cyan-500/20 bg-cyan-500/5",
  },
  BEGINNER: {
    label: "Beginner",
    tone: "text-purple-600 dark:text-purple-400",
    ring: "border-purple-500/20 bg-purple-500/5",
  },
}

// Tailwind classes shared by every interactive form field. Defining them once
// guarantees the same dark-mode contrast everywhere — fixes the bug where the
// previous selects rendered white-on-white in dark mode because their default
// browser styling didn't get the dark slate background.
const FIELD_BASE =
  "w-full min-h-11 rounded-2xl px-4 py-3 text-sm outline-none transition-colors " +
  "border border-black/10 dark:border-white/10 " +
  "bg-slate-100 dark:bg-slate-800 " +
  "text-slate-900 dark:text-white " +
  "placeholder:text-slate-500 dark:placeholder:text-slate-400 " +
  "focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/30"

// <option> elements inherit the OS chrome by default; on dark mode that often
// becomes white. We force a dark slate background + white text so the dropdown
// list is readable. The class is applied to each <option> via the SELECT class.
const SELECT_OPTION_CLASS =
  "bg-white text-slate-900 dark:bg-slate-800 dark:text-white"

const EMPTY_CAMPER_FORM: CreateCamperPayload = {
  name: "",
  age: 10,
  skillLevel: "BEGINNER",
  sandoSize: "M",
  sandoColor: "Black",
  pictureUrl: "",
}

// Picture preview pipeline: we downscale on a <canvas> and re-encode JPEG before
// anything leaves the browser. A phone photo can easily be 20 MB, but after the
// downscale below the data URL we actually send is usually 30–80 KB — so the
// "20 MB photos work" promise is held by the INPUT guard, not by the column.
const MAX_PICTURE_DIMENSION = 480 // px on the longer edge after downscale
// Input ceiling — fail fast with a friendly toast if the user picks a file
// larger than this. Most modern phone JPEGs land at 5–20 MB.
const MAX_INPUT_FILE_BYTES = 25 * 1024 * 1024 // 25 MB
// Hard ceiling for the *downscaled* base64 string that actually gets POSTed.
// Generous so a high-DPI shot of a colorful scene still fits; column on the
// server is TEXT so anything that passes this check stores cleanly.
const MAX_PICTURE_BYTES = 2_000_000 // ~1.4 MB of JPEG, ~2 MB of base64

export default function Campers() {

  // --- Data state ---
  const [batches, setBatches] = useState<Batch[]>([])
  const [activeBatchId, setActiveBatchId] = useState<string | null>(null)
  const [campers, setCampers] = useState<Camper[]>([])

  const [loadingBatches, setLoadingBatches] = useState(true)
  const [loadingCampers, setLoadingCampers] = useState(false)

  // --- Modal state ---
  const [batchModalOpen, setBatchModalOpen] = useState(false)
  const [batchName, setBatchName] = useState("")

  const [camperModalOpen, setCamperModalOpen] = useState(false)
  const [editingCamperId, setEditingCamperId] = useState<string | null>(null)
  const [camperForm, setCamperForm] = useState<CreateCamperPayload>(EMPTY_CAMPER_FORM)

  // Hidden file input used by the picture placeholder. Triggers the native
  // device picker (gallery / camera on mobile, file dialog on desktop) when
  // the user clicks the picture in the modal.
  const pictureInputRef = useRef<HTMLInputElement | null>(null)

  // --- Effects ---
  useEffect(() => {
    void refreshBatches()
  }, [])

  useEffect(() => {
    if (!activeBatchId) {
      setCampers([])
      return
    }
    void refreshCampers(activeBatchId)
  }, [activeBatchId])

  async function refreshBatches() {
    setLoadingBatches(true)
    try {
      const data = await listBatches()
      setBatches(data)
      if (!activeBatchId && data.length > 0) {
        setActiveBatchId(data[0].id)
      } else if (activeBatchId && !data.some((b) => b.id === activeBatchId)) {
        setActiveBatchId(data[0]?.id ?? null)
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load batches")
    } finally {
      setLoadingBatches(false)
    }
  }

  async function refreshCampers(batchId: string) {
    setLoadingCampers(true)
    try {
      const data = await listCampers(batchId)
      setCampers(data)
    } catch (err: any) {
      toast.error(err.message || "Failed to load campers")
    } finally {
      setLoadingCampers(false)
    }
  }

  // --- Handlers ---
  async function handleCreateBatch() {
    const trimmed = batchName.trim()
    if (!trimmed) {
      toast.error("Batch name is required")
      return
    }
    try {
      const created = await createBatch({ name: trimmed })
      setBatches((prev) => [created, ...prev])
      setActiveBatchId(created.id)
      setBatchModalOpen(false)
      setBatchName("")
      toast.success("Batch created")
    } catch (err: any) {
      toast.error(err.message || "Failed to create batch")
    }
  }

  async function handleDeleteBatch(batch: Batch) {
    if (!confirm(`Delete batch "${batch.name}" and all its campers?`)) return
    try {
      await deleteBatch(batch.id)
      const remaining = batches.filter((b) => b.id !== batch.id)
      setBatches(remaining)
      setActiveBatchId(remaining[0]?.id ?? null)
      toast.success("Batch deleted")
    } catch (err: any) {
      toast.error(err.message || "Failed to delete batch")
    }
  }

  function openCreateCamperModal() {
    setEditingCamperId(null)
    setCamperForm(EMPTY_CAMPER_FORM)
    setCamperModalOpen(true)
  }

  function openEditCamperModal(camper: Camper) {
    setEditingCamperId(camper.id)
    setCamperForm({
      name: camper.name,
      age: camper.age,
      skillLevel: camper.skillLevel,
      sandoSize: camper.sandoSize,
      sandoColor: camper.sandoColor,
      pictureUrl: camper.pictureUrl ?? "",
    })
    setCamperModalOpen(true)
  }

  async function handleSubmitCamper() {
    if (!activeBatchId) {
      toast.error("Pick a batch first")
      return
    }
    if (!camperForm.name.trim()) {
      toast.error("Camper name is required")
      return
    }
    try {
      if (editingCamperId) {
        const updated = await updateCamper(activeBatchId, editingCamperId, camperForm)
        setCampers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
        toast.success("Camper updated")
      } else {
        const created = await createCamper(activeBatchId, camperForm)
        setCampers((prev) => [...prev, created])
        toast.success("Camper added")
      }
      setCamperModalOpen(false)
    } catch (err: any) {
      toast.error(err.message || "Failed to save camper")
    }
  }

  async function handleDeleteCamper(camper: Camper) {
    if (!activeBatchId) return
    if (!confirm(`Delete camper "${camper.name}"?`)) return
    try {
      await deleteCamper(activeBatchId, camper.id)
      setCampers((prev) => prev.filter((c) => c.id !== camper.id))
      toast.success("Camper deleted")
    } catch (err: any) {
      toast.error(err.message || "Failed to delete camper")
    }
  }

  // Multi-select: backend toggles the requested award on or off in the set.
  // We mirror that locally by inverting membership for instant UI feedback,
  // then reconcile with whatever the server returned.
  async function handleToggleAward(camper: Camper, award: Award) {
    if (!activeBatchId) return
    try {
      const updated = await toggleAward(activeBatchId, camper.id, award)
      setCampers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
    } catch (err: any) {
      toast.error(err.message || "Failed to update award")
    }
  }

  // Reads a file the user picked, downsamples it on a canvas, and stores the
  // resulting data URL into form state so the preview shows instantly and the
  // payload to the server stays small.
  async function handlePictureSelected(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Please pick an image file")
      return
    }
    if (file.size > MAX_INPUT_FILE_BYTES) {
      // Reject 25 MB+ inputs up front rather than spinning on a huge decode
      // that's going to be thrown away after downscale anyway.
      const mb = (file.size / (1024 * 1024)).toFixed(1)
      toast.error(`That photo is ${mb} MB. Pick one under 25 MB.`)
      return
    }
    try {
      const dataUrl = await downscaleToDataUrl(file)
      if (dataUrl.length > MAX_PICTURE_BYTES) {
        // Should be very rare after downscale — only triggers if the original
        // is dramatically high-detail and the JPEG compressor couldn't shrink it.
        toast.error("That picture is unusually large. Try a smaller image.")
        return
      }
      // Functional setter — guarantees we update the *latest* form state even
      // if React batches this after another change, so the preview never
      // silently drops the new picture.
      setCamperForm((prev) => ({ ...prev, pictureUrl: dataUrl }))
    } catch (err: any) {
      toast.error(err.message || "Failed to read picture")
    }
  }

  // --- Derived: segregate by skill level in canonical order ---
  const groupedCampers: Record<SkillLevel, Camper[]> = useMemo(() => {
    const groups: Record<SkillLevel, Camper[]> = {
      ADVANCED: [],
      INTERMEDIATE: [],
      BEGINNER: [],
    }
    for (const camper of campers) {
      groups[camper.skillLevel].push(camper)
    }
    return groups
  }, [campers])

  const activeBatch = batches.find((b) => b.id === activeBatchId)

  return (

    <MainLayout>

      <PageWrapper>

        {/* Header */}
        <div className="mb-5">

          <div className="bg-white dark:bg-[#081028]/70 backdrop-blur-xl border border-black/10 dark:border-orange-500/10 rounded-2xl p-5 flex items-center justify-between gap-3">

            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white break-words">
                Campers
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 break-words">
                Manage your basketball camp batches and roster
              </p>
            </div>

            <div className="w-12 h-12 min-w-[3rem] rounded-full bg-orange-400 shadow-[0_0_30px_rgba(251,146,60,0.7)] flex items-center justify-center shrink-0">
              <BasketballIcon size={22} className="text-slate-900 dark:text-white" />
            </div>

          </div>

        </div>

        {/* Layout: batches sidebar + main. On mobile, batches stack above
            the content for a single-column scroll experience. */}
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-5">

          {/* Batch list */}
          <aside className="bg-white dark:bg-[#081028]/70 border border-black/10 dark:border-cyan-500/10 rounded-2xl p-3 backdrop-blur-xl h-fit">

            <div className="flex items-center justify-between mb-3 px-2">
              <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Batches
              </h2>
              <button
                onClick={() => setBatchModalOpen(true)}
                aria-label="Create batch"
                className="w-11 h-11 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.45)]"
                title="Create batch"
              >
                <Plus size={18} />
              </button>
            </div>

            {loadingBatches ? (
              <div className="flex items-center gap-2 text-slate-500 px-3 py-4">
                <Loader2 size={16} className="animate-spin" /> Loading...
              </div>
            ) : batches.length === 0 ? (
              <div className="text-slate-500 dark:text-slate-400 text-sm px-3 py-4">
                No batches yet. Create your first one.
              </div>
            ) : (
              <ul className="flex flex-col gap-1">
                {batches.map((batch) => {
                  const active = batch.id === activeBatchId
                  return (
                    <li key={batch.id}>
                      <div
                        className={`
                          group flex items-center justify-between gap-2
                          rounded-xl px-3 py-3 transition-all cursor-pointer min-h-11
                          ${active
                            ? "bg-cyan-500/15 border border-cyan-400/30"
                            : "border border-transparent hover:bg-black/5 dark:hover:bg-white/5"}
                        `}
                        onClick={() => setActiveBatchId(batch.id)}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-white break-words [overflow-wrap:anywhere]">
                            {batch.name}
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">
                            {batch.camperCount} camper{batch.camperCount === 1 ? "" : "s"}
                          </p>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            void handleDeleteBatch(batch)
                          }}
                          aria-label={`Delete batch ${batch.name}`}
                          className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-red-500 hover:text-red-400 transition-opacity w-11 h-11 flex items-center justify-center"
                          title="Delete batch"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}

          </aside>

          {/* Main panel */}
          <section className="flex flex-col gap-4 min-w-0">

            {activeBatch ? (
              <>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white break-words">
                      {activeBatch.name}
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">
                      {campers.length} camper{campers.length === 1 ? "" : "s"} grouped by skill level
                    </p>
                  </div>

                  <button
                    onClick={openCreateCamperModal}
                    className="bg-orange-500 hover:bg-orange-400 transition-all rounded-2xl px-5 py-3 text-sm font-medium flex items-center gap-2 shadow-[0_0_20px_rgba(251,146,60,0.5)] min-h-11"
                  >
                    <Plus size={18} />
                    Add Camper
                  </button>
                </div>

                {loadingCampers ? (
                  <div className="flex items-center gap-2 text-slate-500 py-10 justify-center">
                    <Loader2 size={18} className="animate-spin" /> Loading campers...
                  </div>
                ) : campers.length === 0 ? (
                  <div className="bg-white dark:bg-[#081028]/70 border border-dashed border-black/10 dark:border-white/10 rounded-2xl p-10 text-center text-slate-500">
                    No campers in this batch yet. Add the first one.
                  </div>
                ) : (
                  SKILL_ORDER.map((level) => {
                    const section = groupedCampers[level]
                    if (section.length === 0) return null
                    const meta = SECTION_META[level]
                    return (
                      <div key={level} className="flex flex-col gap-3">

                        <div className={`flex items-center gap-3 rounded-xl border ${meta.ring} px-4 py-2`}>
                          <span className={`text-sm font-bold uppercase tracking-wide ${meta.tone}`}>
                            {meta.label}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {section.length} camper{section.length === 1 ? "" : "s"}
                          </span>
                        </div>

                        <div className="flex flex-col gap-3">
                          {section.map((camper) => (
                            <CamperRowCard
                              key={camper.id}
                              camper={camper}
                              onToggleAward={handleToggleAward}
                              onEdit={openEditCamperModal}
                              onDelete={handleDeleteCamper}
                            />
                          ))}
                        </div>

                      </div>
                    )
                  })
                )}

              </>
            ) : (
              <div className="bg-white dark:bg-[#081028]/70 border border-dashed border-black/10 dark:border-white/10 rounded-2xl p-12 text-center text-slate-500">
                Pick a batch on the left, or create one to get started.
              </div>
            )}

          </section>

        </div>

        {/* Create Batch Modal */}
        {batchModalOpen && (
          <Modal title="New Batch" onClose={() => setBatchModalOpen(false)}>
            <div className="flex flex-col gap-3">
              <Field label="Batch Name">
                <input
                  type="text"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  placeholder="e.g. Batch June 2026"
                  className={FIELD_BASE}
                  autoFocus
                />
              </Field>
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 mt-2">
                <button
                  onClick={() => setBatchModalOpen(false)}
                  className="rounded-2xl px-4 py-3 text-sm border border-black/10 dark:border-white/10 text-slate-600 dark:text-slate-300 min-h-11"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateBatch}
                  className="rounded-2xl px-4 py-3 text-sm bg-cyan-500 hover:bg-cyan-400 text-white min-h-11"
                >
                  Create
                </button>
              </div>
            </div>
          </Modal>
        )}

        {/* Create / Edit Camper Modal */}
        {camperModalOpen && (
          <Modal
            title={editingCamperId ? "Edit Camper" : "Add Camper"}
            onClose={() => setCamperModalOpen(false)}
          >

            {/* Hidden file input — triggered by clicking the picture placeholder */}
            <input
              ref={pictureInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void handlePictureSelected(file)
                // Reset value so picking the same file twice still fires onChange
                if (e.target) e.target.value = ""
              }}
            />

            {/* Picture picker — click anywhere on the placeholder to open the device file picker */}
            <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">

              <button
                type="button"
                onClick={() => pictureInputRef.current?.click()}
                aria-label="Choose camper picture from device"
                className="
                  group w-24 h-24 rounded-3xl overflow-hidden
                  border-2 border-dashed border-cyan-500/40
                  bg-cyan-500/5 hover:bg-cyan-500/10
                  flex items-center justify-center transition-all
                  shrink-0
                "
              >
                {camperForm.pictureUrl ? (
                  <img
                    src={camperForm.pictureUrl}
                    alt="Camper preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon size={28} className="text-cyan-600 dark:text-cyan-400 group-hover:scale-110 transition-transform" />
                )}
              </button>

              <div className="flex flex-col gap-1 text-center sm:text-left">
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  Camper picture
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tap the photo to pick from your gallery or take one with your camera.
                </p>
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-1">
                  <button
                    type="button"
                    onClick={() => pictureInputRef.current?.click()}
                    className="flex items-center gap-2 text-xs px-3 py-2 rounded-xl bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 min-h-11"
                  >
                    <Camera size={14} /> Choose photo
                  </button>
                  {camperForm.pictureUrl && (
                    <button
                      type="button"
                      onClick={() => setCamperForm({ ...camperForm, pictureUrl: "" })}
                      className="flex items-center gap-2 text-xs px-3 py-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 min-h-11"
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  )}
                </div>
              </div>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              <Field label="Name">
                <input
                  type="text"
                  value={camperForm.name}
                  onChange={(e) => setCamperForm({ ...camperForm, name: e.target.value })}
                  className={FIELD_BASE}
                />
              </Field>

              <Field label="Age">
                <input
                  type="number"
                  min={4}
                  max={99}
                  value={camperForm.age}
                  onChange={(e) =>
                    setCamperForm({ ...camperForm, age: Number(e.target.value) })
                  }
                  className={FIELD_BASE}
                />
              </Field>

              <Field label="Skill Level">
                <select
                  value={camperForm.skillLevel}
                  onChange={(e) =>
                    setCamperForm({
                      ...camperForm,
                      skillLevel: e.target.value as SkillLevel,
                    })
                  }
                  className={FIELD_BASE}
                >
                  {SKILL_ORDER.map((level) => (
                    <option key={level} value={level} className={SELECT_OPTION_CLASS}>
                      {SECTION_META[level].label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Sando Size">
                <select
                  value={camperForm.sandoSize}
                  onChange={(e) => setCamperForm({ ...camperForm, sandoSize: e.target.value })}
                  className={FIELD_BASE}
                >
                  {["XS", "S", "M", "L", "XL", "XXL"].map((s) => (
                    <option key={s} value={s} className={SELECT_OPTION_CLASS}>{s}</option>
                  ))}
                </select>
              </Field>

              <Field label="Sando Color">
                <input
                  type="text"
                  value={camperForm.sandoColor}
                  onChange={(e) => setCamperForm({ ...camperForm, sandoColor: e.target.value })}
                  className={FIELD_BASE}
                />
              </Field>

            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 mt-4">
              <button
                onClick={() => setCamperModalOpen(false)}
                className="rounded-2xl px-4 py-3 text-sm border border-black/10 dark:border-white/10 text-slate-600 dark:text-slate-300 min-h-11"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitCamper}
                className="rounded-2xl px-4 py-3 text-sm bg-orange-500 hover:bg-orange-400 text-white min-h-11"
              >
                {editingCamperId ? "Save" : "Add"}
              </button>
            </div>

          </Modal>
        )}

      </PageWrapper>

    </MainLayout>

  )
}

// -- Local primitives ---------------------------------------------------------

function Modal({
  title,
  children,
  onClose,
}: {
  title: string
  children: React.ReactNode
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4 py-6 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white dark:bg-[#0f172a] border border-black/10 dark:border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4 gap-3">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white break-words">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 rounded-xl text-slate-500 hover:bg-black/5 dark:hover:bg-white/5 text-xl flex items-center justify-center"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      <label className="text-slate-500 dark:text-slate-400 text-xs">{label}</label>
      {children}
    </div>
  )
}

// -- Image helpers ------------------------------------------------------------

/**
 * Downscales an arbitrary image File so its longer edge ≤ MAX_PICTURE_DIMENSION,
 * then returns a JPEG data URL. Keeps the preview-and-payload pipeline cheap
 * regardless of how large the original camera shot was.
 */
async function downscaleToDataUrl(file: File): Promise<string> {
  const dataUrl = await readAsDataUrl(file)
  const image = await loadImage(dataUrl)

  const longEdge = Math.max(image.width, image.height)
  const scale = longEdge > MAX_PICTURE_DIMENSION
    ? MAX_PICTURE_DIMENSION / longEdge
    : 1

  const w = Math.round(image.width * scale)
  const h = Math.round(image.height * scale)

  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    // Canvas unavailable — fall back to raw data URL so the feature still works.
    return dataUrl
  }
  ctx.drawImage(image, 0, 0, w, h)
  return canvas.toDataURL("image/jpeg", 0.78)
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error("Could not read the image file"))
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Could not decode the image"))
    img.src = src
  })
}
