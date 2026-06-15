// Uniform success envelope — matches Spring's ApiResponse<T> record exactly:
// { success, message, data }.

export type ApiResponse<T> = {
  success: boolean
  message: string
  data: T
}

export function ok<T>(data: T): ApiResponse<T>
export function ok<T>(message: string, data: T): ApiResponse<T>
export function ok<T>(arg1: string | T, arg2?: T): ApiResponse<T> {
  if (arg2 === undefined && typeof arg1 !== "string") {
    return { success: true, message: "OK", data: arg1 as T }
  }
  // Two-arg form: (message, data). Note data may legitimately be null.
  if (typeof arg1 === "string") {
    return { success: true, message: arg1, data: arg2 as T }
  }
  return { success: true, message: "OK", data: arg1 as T }
}
