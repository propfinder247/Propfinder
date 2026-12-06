"use client";

import { useRouter } from "next/navigation";
import { filterHref, filterKeys } from "@/lib/filter";

export function FilterForm({
  path,
  children,
}: {
  path: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <form
      className="filters"
      action={path}
      method="get"
      onSubmit={(event) => {
        event.preventDefault();
        event.currentTarget.closest("dialog")?.close();
        const data = new FormData(event.currentTarget);
        const query = Object.fromEntries(
          filterKeys.map((key) => [key, String(data.get(key) ?? "")]),
        );
        router.push(filterHref(path, query));
      }}
    >
      {children}
    </form>
  );
}
