interface ErrorPayload {
  code: string;
  message: string;
  originalError?: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
}

const createErrorPayload = (
  code: string,
  message: string,
  options?: {
    originalError?: string;
    metadata?: Record<string, unknown>;
  }
): ErrorPayload => {
  return {
    code,
    message,
    originalError: options?.originalError,
    metadata: options?.metadata,
    timestamp: new Date().toISOString(),
  };
};

export const createNotFoundError = (
  resource: string,
  id?: string,
  metadata?: Record<string, unknown>
): [ErrorPayload, 404] => {
  const message = id
    ? `${resource} with ID ${id} not found`
    : `${resource} not found`;
  return [createErrorPayload("NOT_FOUND", message, { metadata }), 404];
};

export const createValidationError = (
  message: string,
  metadata?: Record<string, unknown>
): [ErrorPayload, 400] => {
  return [createErrorPayload("VALIDATION_ERROR", message, { metadata }), 400];
};

export const createUnauthorizedError = (
  message = "Unauthorized",
  metadata?: Record<string, unknown>
): [ErrorPayload, 401] => {
  return [createErrorPayload("UNAUTHORIZED", message, { metadata }), 401];
};

export const createForbiddenError = (
  message = "Forbidden",
  metadata?: Record<string, unknown>,
  code = "FORBIDDEN"
): [ErrorPayload, 403] => {
  return [createErrorPayload(code, message, { metadata }), 403];
};

export const createConflictError = (
  message: string,
  metadata?: Record<string, unknown>
): [ErrorPayload, 409] => {
  return [createErrorPayload("CONFLICT", message, { metadata }), 409];
};

export const createInternalServerError = (payload: {
  message?: string;
  error?: string;
  metadata?: Record<string, unknown>;
}): [ErrorPayload, 500] => {
  return [
    createErrorPayload(
      "INTERNAL_SERVER_ERROR",
      payload.message ?? "An unexpected error occurred",
      {
        originalError: payload.error,
        metadata: payload.metadata,
      }
    ),
    500,
  ];
};

export const isErrorPayload = (error: unknown): error is ErrorPayload => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "message" in error &&
    "timestamp" in error
  );
};
