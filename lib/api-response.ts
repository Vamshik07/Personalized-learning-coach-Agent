import { NextResponse } from 'next/server';

/**
 * Standardized API response type
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Create a success response
 */
export function successResponse<T>(
  data: T,
  messageOrStatus?: string | number,
  status?: number
) {
  const responseStatus = typeof messageOrStatus === 'number' ? messageOrStatus : status ?? 200;

  return NextResponse.json({
    success: true,
    data,
    message: typeof messageOrStatus === 'string' ? messageOrStatus : undefined,
  }, {
    status: responseStatus,
  });
}

/**
 * Create an error response
 */
export function errorResponse(
  error: string,
  messageOrStatus?: string | number,
  status?: number
) {
  const responseStatus = typeof messageOrStatus === 'number' ? messageOrStatus : status ?? 500;

  return NextResponse.json({
    success: false,
    error,
    message: typeof messageOrStatus === 'string' ? messageOrStatus : undefined,
  }, {
    status: responseStatus,
  });
}

/**
 * Handle API errors
 */
export function handleApiError(error: unknown) {
  console.error('API Error:', error);

  if (error instanceof Error) {
    return errorResponse(error.message);
  }

  return errorResponse('An unexpected error occurred');
}

/**
 * Get HTTP status code for error
 */
export function getStatusCode(error: unknown): number {
  if (error instanceof Error) {
    if (error.message.includes('not found')) return 404;
    if (error.message.includes('unauthorized')) return 401;
    if (error.message.includes('forbidden')) return 403;
  }

  return 500;
}
