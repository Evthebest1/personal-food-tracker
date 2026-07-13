"use client";

import { useEffect, useState } from "react";

export default function EntryPhoto({ path }: { path: string }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    (async () => {
      const res = await fetch(`/api/photo-url?path=${encodeURIComponent(path)}`);
      const json = await res.json();
      if (!ignore) setUrl(json.url ?? null);
    })();
    return () => {
      ignore = true;
    };
  }, [path]);

  if (!url) return <div className="h-14 w-14 shrink-0 rounded-xl bg-neutral-100" />;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt="Meal"
      className="h-14 w-14 shrink-0 rounded-xl object-cover"
    />
  );
}
