export type ApiError = string | { message: string }

export type ApiSuccess<TData> = {
  success: true
  data: TData
  error: null
}

export type ApiFailure = {
  success: false
  data: null
  error: ApiError
}

export type ApiResponse<TData> = ApiSuccess<TData> | ApiFailure
