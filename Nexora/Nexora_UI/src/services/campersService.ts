import { apiFetch } from "./apiClient"

// -- Domain types (mirror the backend records) -------------------------------

export type SkillLevel =
  | "ADVANCED"
  | "INTERMEDIATE"
  | "BEGINNER"

export type Award =
  | "NONE"
  | "MIP"
  | "MDP"
  | "MVP"

export type Batch = {
  id: string
  name: string
  createdAt: string
  camperCount: number
}

export type Camper = {
  id: string
  batchId: string
  name: string
  age: number
  skillLevel: SkillLevel
  sandoSize: string
  sandoColor: string
  pictureUrl: string | null
  // Multi-select: a camper can hold any combination of MIP / MDP / MVP. Empty
  // array = no medals. NONE is never present.
  awards: Array<Exclude<Award, "NONE">>
}

export type CreateBatchPayload = {
  name: string
}

export type CreateCamperPayload = {
  name: string
  age: number
  skillLevel: SkillLevel
  sandoSize: string
  sandoColor: string
  pictureUrl?: string | null
}

export type UpdateCamperPayload = CreateCamperPayload

// -- API surface --------------------------------------------------------------

async function unwrap<T>(response: Response, fallback: string): Promise<T> {
  // 204 No Content has no body to parse.
  if (response.status === 204) {
    return undefined as unknown as T
  }
  const result = await response.json()
  if (!response.ok) {
    throw new Error(result.message || fallback)
  }
  return result.data as T
}

export async function listBatches(): Promise<Batch[]> {
  const response = await apiFetch("/campers/batches")
  return unwrap(response, "Failed to load batches")
}

export async function createBatch(
  payload: CreateBatchPayload
): Promise<Batch> {
  const response = await apiFetch("/campers/batches", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  return unwrap(response, "Failed to create batch")
}

export async function deleteBatch(batchId: string): Promise<void> {
  const response = await apiFetch(`/campers/batches/${batchId}`, {
    method: "DELETE",
  })
  await unwrap<void>(response, "Failed to delete batch")
}

export async function listCampers(batchId: string): Promise<Camper[]> {
  const response = await apiFetch(`/campers/batches/${batchId}/campers`)
  return unwrap(response, "Failed to load campers")
}

export async function createCamper(
  batchId: string,
  payload: CreateCamperPayload
): Promise<Camper> {
  const response = await apiFetch(`/campers/batches/${batchId}/campers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  return unwrap(response, "Failed to create camper")
}

export async function updateCamper(
  batchId: string,
  camperId: string,
  payload: UpdateCamperPayload
): Promise<Camper> {
  const response = await apiFetch(`/campers/batches/${batchId}/campers/${camperId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  return unwrap(response, "Failed to update camper")
}

export async function toggleAward(
  batchId: string,
  camperId: string,
  award: Award
): Promise<Camper> {
  const response = await apiFetch(
    `/campers/batches/${batchId}/campers/${camperId}/award`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ award }),
    }
  )
  return unwrap(response, "Failed to update award")
}

export async function deleteCamper(
  batchId: string,
  camperId: string
): Promise<void> {
  const response = await apiFetch(
    `/campers/batches/${batchId}/campers/${camperId}`,
    { method: "DELETE" }
  )
  await unwrap<void>(response, "Failed to delete camper")
}
