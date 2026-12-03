"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FormError,
  FormTextarea,
  SwitchField,
  TextInput,
} from "@/components/form";
import { hasErrors, required, useFieldErrors } from "@/lib/validation";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { resolveImageUrl } from "@/lib/cloudfront";
import { createPost, updatePost } from "@/lib/store/postsSlice";
import { Post } from "@/services/post-service";
import { uploadFiles } from "@/services/upload-service";
import { toErrorMessage } from "@/lib/api-client";

type PostFormProps = {
  post: Post | null;
  onSuccess: () => void;
  onCancel: () => void;
};

type FieldErrors = {
  title?: string;
};

export function PostForm({ post, onSuccess, onCancel }: PostFormProps) {
  const dispatch = useAppDispatch();
  const saveStatus = useAppSelector((state) => state.posts.saveStatus);
  const saveError = useAppSelector((state) => state.posts.saveError);

  const [title, setTitle] = useState(post?.title ?? "");
  const [category, setCategory] = useState(post?.category ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [published, setPublished] = useState(post ? post.published : true);
  const [keptCover, setKeptCover] = useState<string | null>(
    post?.coverImage ?? null,
  );
  const [newCoverFile, setNewCoverFile] = useState<File | null>(null);
  const { errors, setErrors, clearError } = useFieldErrors<FieldErrors>();
  const [uploading, setUploading] = useState(false);

  const saving = saveStatus === "loading" || uploading;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const next: FieldErrors = {};
    const titleError = required("El título es requerido.")(title);
    if (titleError) next.title = titleError;
    setErrors(next);
    if (hasErrors(next)) return;

    setUploading(true);
    try {
      const uploaded =
        newCoverFile !== null ? await uploadFiles([newCoverFile]) : [];

      const input = {
        title: title.trim(),
        category: category.trim() ? category.trim() : null,
        excerpt: excerpt.trim() ? excerpt.trim() : null,
        coverImage:
          uploaded.length > 0 ? uploaded[0].url : (keptCover ?? null),
        content: content.trim() ? content : null,
        published,
      };

      if (post) {
        await dispatch(updatePost({ id: post.id, input })).unwrap();
        toast.success("Artículo actualizado con éxito");
      } else {
        await dispatch(createPost(input)).unwrap();
        toast.success("Artículo creado con éxito");
      }
      onSuccess();
    } catch (error) {
      toast.error(toErrorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <TextInput
        id="post-title"
        label="Título"
        required
        value={title}
        onChange={(event) => {
          setTitle(event.target.value);
          clearError("title");
        }}
        placeholder="p. ej. Guía para subir el volcán de Santa Ana"
        error={errors.title}
      />

      <TextInput
        id="post-category"
        label="Categoría (opcional)"
        value={category}
        onChange={(event) => setCategory(event.target.value)}
        placeholder="p. ej. Volcanes, Playas, Consejos"
      />

      <FormTextarea
        id="post-excerpt"
        label="Resumen (opcional)"
        value={excerpt}
        onChange={(event) => setExcerpt(event.target.value)}
        placeholder="Una o dos líneas que inviten a leer el artículo…"
        rows={2}
      />

      <Field label="Imagen de portada (opcional)" htmlFor="post-cover">
        {keptCover !== null && newCoverFile === null && (
          <div className="flex items-center gap-3 rounded-md border p-2">
            <img
              src={resolveImageUrl(keptCover)}
              alt=""
              className="size-12 shrink-0 rounded object-cover"
            />
            <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
              {keptCover}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0"
              aria-label="Quitar portada"
              onClick={() => setKeptCover(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
        {newCoverFile !== null && (
          <div className="flex items-center gap-3 rounded-md border border-dashed p-2">
            <span className="min-w-0 flex-1 truncate text-xs">
              {newCoverFile.name}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0"
              aria-label="Quitar archivo"
              onClick={() => setNewCoverFile(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
        <Input
          id="post-cover"
          type="file"
          accept="image/*"
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            if (file) setNewCoverFile(file);
            event.target.value = "";
          }}
        />
      </Field>

      <Field label="Contenido (opcional)" htmlFor="post-content">
        <RichTextEditor
          id="post-content"
          value={content}
          onChange={setContent}
        />
      </Field>

      <SwitchField
        id="post-published"
        label="Publicado"
        checked={published}
        onCheckedChange={setPublished}
      />

      <FormError message={saveError} />

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={saving}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          {uploading
            ? "Subiendo imagen…"
            : saveStatus === "loading"
              ? "Guardando…"
              : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
