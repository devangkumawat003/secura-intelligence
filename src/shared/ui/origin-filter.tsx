"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Box } from "@razorpay/blade/components";
import { ORIGIN_FILTER_WORDS, ORIGIN_FILTERS, parseOriginFilter } from "./origin-filter-values";
import { SelectField } from "./select-field";

/** FR-AIC-6 "every list can be filtered by origin": the Source select, its choice in `?origin=`. */
export function OriginFilter({ label = "Source" }: { label?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const value = parseOriginFilter(params.get("origin"));
  return (
    <Box width={{ base: "100%", s: "180px" }}>
      <SelectField
        label={label}
        value={value}
        items={ORIGIN_FILTERS.map((v) => ({ value: v, title: ORIGIN_FILTER_WORDS[v] }))}
        onChange={(v) => {
          const next = new URLSearchParams(params.toString());
          if (v === "all") next.delete("origin");
          else next.set("origin", v);
          const qs = next.toString();
          router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
        }}
      />
    </Box>
  );
}
