"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef } from "react";

type ParamValue = string | number | undefined;
export type ListParamsSchema = Record<string, { type: "string" | "number"; default?: ParamValue }>;

type Parsed<S extends ListParamsSchema> = {
  [K in keyof S]: S[K]["type"] extends "number" ? number | undefined : string | undefined;
};

/**
 * Keeps list state (search, filters, sort, page) in the URL query string so it is
 * shareable, survives reloads and works with the browser back button.
 * Any change other than `page` resets pagination to page 1.
 */
export function useListParams<S extends ListParamsSchema>(schema: S) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // searchParams identity changes on every navigation; the serialised string is the real input.
  const queryString = searchParams.toString();

  // URL updates land asynchronously; remember the latest requested query so that
  // several updates in quick succession build on each other instead of clobbering.
  const pendingQuery = useRef<string | null>(null);
  useEffect(() => {
    if (pendingQuery.current === queryString) pendingQuery.current = null;
  }, [queryString]);

  const params = useMemo(() => {
    const current = new URLSearchParams(queryString);
    const result: Record<string, ParamValue> = {};
    for (const [key, def] of Object.entries(schema)) {
      const raw = current.get(key);
      if (raw === null || raw === "") {
        result[key] = def.default;
      } else if (def.type === "number") {
        const n = Number(raw);
        result[key] = Number.isFinite(n) ? n : def.default;
      } else {
        result[key] = raw;
      }
    }
    return result as Parsed<S>;
  }, [queryString, schema]);

  const setParams = useCallback(
    (patch: Partial<Record<keyof S, ParamValue | null>>) => {
      const next = new URLSearchParams(pendingQuery.current ?? queryString);
      for (const [key, value] of Object.entries(patch)) {
        const def = schema[key];
        if (value === undefined || value === null || value === "" || value === def?.default) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }
      if (!("page" in patch)) next.delete("page");
      const qs = next.toString();
      pendingQuery.current = qs;
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, queryString, schema],
  );

  const resetParams = useCallback(
    (keep: (keyof S)[] = []) => {
      const next = new URLSearchParams();
      for (const key of keep) {
        const value = new URLSearchParams(pendingQuery.current ?? queryString).get(key as string);
        if (value) next.set(key as string, value);
      }
      const qs = next.toString();
      pendingQuery.current = qs;
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, queryString],
  );

  return { params, setParams, resetParams };
}
