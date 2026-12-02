"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import moment from "moment";
import "moment/locale/es";
import { Plus } from "lucide-react";
import { getColumns } from "./column";
import { PostDetailContent, postSections } from "./post-detail";
import { useSession } from "@/lib/session";
import { DataTable } from "@/components/ui/table/data-table";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DetailDrawer } from "@/components/detail-drawer";
import { useDetailParam } from "@/hooks/use-detail-param";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchPosts, removePost } from "@/lib/store/postsSlice";
import { Post } from "@/services/post-service";
import { toErrorMessage } from "@/lib/api-client";

const PostList = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { canWrite } = useSession();
  const items = useAppSelector((state) => state.posts.items);
  const listStatus = useAppSelector((state) => state.posts.listStatus);
  const listError = useAppSelector((state) => state.posts.listError);

  const { verId, openDetail, closeDetail } = useDetailParam();
  const selected = items.find((item) => item.id === verId) ?? null;
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (listStatus === "idle") {
      dispatch(fetchPosts());
    }
  }, [dispatch, listStatus]);

  const openView = (post: Post) => {
    openDetail(post.id);
  };

  const openEdit = (post: Post) => {
    router.push(`/panel/blog/${post.id}/editar`);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (deleteId === null) return;
    setDeleting(true);
    try {
      await dispatch(removePost(deleteId)).unwrap();
      toast.success("Artículo eliminado con éxito");
      setDeleteId(null);
    } catch (error) {
      toast.error(toErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  if (listStatus === "loading" || listStatus === "idle") {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Cargando artículos…
      </p>
    );
  }

  if (listStatus === "failed") {
    return (
      <div className="rounded-md border p-6 text-center">
        <p className="text-sm font-medium text-red-600">{listError}</p>
        <Button onClick={() => dispatch(fetchPosts())} className="mt-4">
          Reintentar
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="flex justify-end">
        {canWrite && (
          <Button asChild>
            <Link href="/panel/blog/nuevo">
              <Plus className="h-4 w-4" /> Crear artículo
            </Link>
          </Button>
        )}
      </div>
      <DataTable
        placeholder="Buscar por título..."
        columns={getColumns(openView, openEdit, handleDelete, canWrite)}
        filterColumn="title"
        data={items}
      />
      <DetailDrawer
        open={selected !== null}
        onClose={closeDetail}
        title={selected?.title ?? "Ver artículo"}
        subtitle={
          selected
            ? `Creado el ${moment(selected.createdAt).locale("es").format("LLL")}`
            : undefined
        }
        sections={selected ? postSections(selected) : []}
        editHref={
          selected && canWrite
            ? `/panel/blog/${selected.id}/editar`
            : undefined
        }
      >
        {selected && <PostDetailContent post={selected} />}
      </DetailDrawer>
      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Eliminar artículo"
        description="¿Estás seguro de que deseas eliminar este artículo? Esta acción no se puede deshacer."
        busy={deleting}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default PostList;
