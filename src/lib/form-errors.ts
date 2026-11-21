import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "@/lib/api-client";

/**
 * Maps API field errors (`errors: [{ field, message }]`) onto react-hook-form fields.
 * Returns true when at least one field error was applied, so callers can decide
 * whether to show a general error banner as well.
 */
export function applyServerFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  knownFields: readonly Path<T>[],
  overrides: Partial<Record<Path<T>, string>> = {},
): boolean {
  if (!(error instanceof ApiError) || error.errors.length === 0) return false;
  let applied = false;
  for (const { field, message } of error.errors) {
    if ((knownFields as readonly string[]).includes(field)) {
      const name = field as Path<T>;
      setError(
        name,
        { type: "server", message: overrides[name] ?? message },
        { shouldFocus: !applied },
      );
      applied = true;
    }
  }
  return applied;
}
