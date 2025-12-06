import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Normalizes a phone number to 9 digits by removing non-digit characters
 * and stripping the country code (992) if present
 */
export function normalizePhoneNumber(phone: string): string {
  let normalized = phone.replace(/\D/g, "")
  if (normalized.startsWith("992")) {
    normalized = normalized.slice(3)
  }
  return normalized.substring(0, 9)
}

/**
 * Validates that a phone number is exactly 9 digits
 */
export function validatePhoneNumber(phone: string): boolean {
  const normalized = normalizePhoneNumber(phone)
  return normalized.length === 9 && /^\d{9}$/.test(normalized)
}

/**
 * Formats a price value to display format
 * Handles both string and number inputs, removes "от " prefix, ensures "TJS" suffix
 */
export function formatPrice(price: string | number): string {
  if (typeof price === "number") {
    return `${price.toFixed(2)} TJS`
  }
  
  if (!price || typeof price !== "string") {
    return "0.00 TJS"
  }
  
  // Remove "от " prefix if present
  let cleaned = price.replace(/^от\s+/i, "").trim()
  
  // Remove existing TJS suffix and dots
  cleaned = cleaned.replace(/\s*TJS\.?/i, "").trim()
  
  // Extract numeric value
  const numericValue = parseFloat(cleaned)
  
  if (isNaN(numericValue)) {
    return "0.00 TJS"
  }
  
  return `${numericValue.toFixed(2)} TJS`
}
