"use client";

import { useMemo } from "react";
import moment from "moment";
import "moment/locale/es";
import { Badge } from "@/components/ui/badge";
import type { DetailSection } from "@/components/detail-drawer";
import { Post } from "@/services/post-service";
import { resolveImageUrl } from "@/lib/cloudfront";
import { sanitizeHtml } from "@/lib/sanitize-html";

export function postSections(post: Post): DetailSection[] {
  return [
    {
      title: "Datos",
      rows: [
        {
          label: "Estado",
          value: post.published ? (
            <Badge variant="default">Publicado</Badge>
          ) : (
            <Badge variant="secondary">Borrador</Badge>
          ),
        },
        { label: "Categoría", value: post.category || "—" },
        {
          label: "Creado",
          value: moment(post.createdAt).locale("es").format("LLL"),
        },
        { label: "ID", value: post.id },
      ],
    },
  ];
}

/** Portada, resumen y contenido del artículo (bajo las secciones). */
export function PostDetailContent({ post }: { post: Post }) {
  const cleanHtml = useMemo(
    () => (post.content ? sanitizeHtml(post.content) : ""),
    [post.content],
  );

  return (
    <div className="space-y-4">
      {post.coverImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={resolveImageUrl(post.coverImage)}
          alt=""
          className="max-h-60 w-full rounded-2xl border border-neutral-200 object-cover"
        />
      ) : null}

      {post.excerpt ? (
        <section
          aria-label="Resumen"
          className="rounded-2xl border border-neutral-200 p-4"
        >
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Resumen
          </h3>
          <p className="text-sm text-neutral-700">{post.excerpt}</p>
        </section>
      ) : null}

      <section
        aria-label="Contenido"
        className="rounded-2xl border border-neutral-200 p-4"
      >
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Contenido
        </h3>
        {cleanHtml ? (
          <div
            className="rich-text-content text-sm text-neutral-900"
            dangerouslySetInnerHTML={{ __html: cleanHtml }}
          />
        ) : (
          <p className="text-sm text-neutral-500">
            Este artículo no tiene contenido.
          </p>
        )}
      </section>
    </div>
  );
}
