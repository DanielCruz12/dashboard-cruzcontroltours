"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Sincroniza el detalle abierto con la URL (`?ver=ID`): el enlace
 * se puede compartir (al cargar con el parámetro, el drawer se abre
 * cuando llegan los datos) y el botón Atrás abre/cierra el drawer.
 */
export function useDetailParam(param = "ver") {
  const router = useRouter();
  const pathname = usePathname();
  const [verId, setVerId] = useState<string | null>(null);

  const read = useCallback(() => {
    const value = new URLSearchParams(window.location.search).get(param);
    setVerId(value && value.length > 0 ? value : null);
  }, [param]);

  useEffect(() => {
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, [read]);

  const openDetail = useCallback(
    (id: string) => {
      setVerId(id);
      router.push(`${pathname}?${param}=${encodeURIComponent(id)}`, {
        scroll: false,
      });
    },
    [router, pathname, param],
  );

  const closeDetail = useCallback(() => {
    setVerId(null);
    router.push(pathname, { scroll: false });
  }, [router, pathname]);

  return { verId, openDetail, closeDetail };
}
