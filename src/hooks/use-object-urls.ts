"use client";

import { useEffect, useState } from "react";

/**
 * URLs temporales (`blob:`) para previsualizar archivos locales.
 * Se revocan solas cuando cambian los archivos o se desmonta.
 */
export function useObjectUrls(files: File[]): string[] {
  const [urls, setUrls] = useState<string[]>([]);

  useEffect(() => {
    const next = files.map((file) => URL.createObjectURL(file));
    setUrls(next);
    return () => {
      next.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  return urls;
}
