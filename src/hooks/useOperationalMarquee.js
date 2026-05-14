import { useEffect, useState } from "react";
import { fetchOperationalMarqueeItems } from "../api/operationalMarquee";

/**
 * Resolves operational ticker lines for a layout scope (hardcoded or API when enabled).
 * See `OPERATIONAL_MARQUEE_SCOPES` and `fetchOperationalMarqueeItems` in `src/api/operationalMarquee.js`.
 *
 * @param {string | null | undefined} scope
 * @returns {{ items: string[]; loading: boolean }}
 */
export function useOperationalMarquee(scope) {
  const [items, setItems] = useState(/** @type {string[]} */ ([]));
  const [loading, setLoading] = useState(Boolean(scope));

  useEffect(() => {
    if (scope == null || scope === "") {
      setItems([]);
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    setLoading(true);

    fetchOperationalMarqueeItems(scope).then((next) => {
      if (!cancelled) {
        setItems(Array.isArray(next) ? next : []);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [scope]);

  return { items, loading };
}
