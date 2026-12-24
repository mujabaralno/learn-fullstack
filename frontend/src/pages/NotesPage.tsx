import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Header from "../components/Header";
import NoteForm from "../components/NoteForm";
import { api, getMe, getNotes } from "../lib/api";
import type { Note, User } from "../types";

const dayOnly = new Intl.DateTimeFormat("id-ID", { day: "2-digit" });
const monthYear = new Intl.DateTimeFormat("id-ID", {
  month: "short",
  year: "numeric",
});

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8102e]";
const textButton = `min-h-10 px-3 text-sm font-semibold underline-offset-4 hover:underline active:bg-[#14213d]/10 disabled:opacity-50 ${focusRing}`;

const NotesPage = () => {
  const queryClient = useQueryClient();
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const { data: user, isPending } = useQuery<User | null>({
    queryKey: ["me"],
    queryFn: () => getMe(),
  });
  const notes = useQuery({
    queryKey: ["notes"],
    queryFn: () => getNotes(),
    enabled: !!user,
  });
  const deleteNote = useMutation({
    mutationFn: (id: number) => api(`/notes/${id}`, { method: "DELETE" }),
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["notes"] })
        setConfirmId(null)
    },
  });

  if (isPending)
    return (
      <p
        role="status"
        className="grid min-h-dvh place-items-center bg-white text-[#14213d]"
      >
        Mengecek sesi...
      </p>
    );
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-dvh bg-white text-[#14213d] selection:bg-[#c8102e] selection:text-white">
      <Header />

      <main className="mx-auto grid max-w-4xl gap-10 px-6 py-10 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-0 md:py-16">
        <div className="md:sticky md:top-8 md:self-start md:pr-8">
          <h1 className="text-5xl font-bold leading-[0.95] tracking-tighter">
            Catatanmu
          </h1>
          <p className="mt-3 mb-8 border-t-4 border-[#14213d] pt-3 text-sm text-[#14213d]/70">
            {notes.data
              ? `${notes.data.length} catatan tersimpan`
              : "Buku catatan pribadi"}
          </p>
          <NoteForm />
        </div>

        <section
          aria-label="Daftar catatan"
          className="border-t-2 border-[#c8102e] md:border-t-0 md:border-l-2"
        >
          {notes.isPending && (
            <p role="status" className="py-6 text-[#14213d]/70 md:pl-8">
              Memuat catatan...
            </p>
          )}

          {notes.isError && (
            <div role="alert" className="bg-[#c8102e]/5 p-6 md:pl-8">
              <p className="text-[#a30d25]">{notes.error.message}</p>
              <button
                type="button"
                onClick={() => notes.refetch()}
                className={`${textButton} -ml-3 mt-2 text-[#a30d25]`}
              >
                Coba lagi
              </button>
            </div>
          )}

          {notes.data?.length === 0 && (
            <div className="py-16 md:pl-8">
              <p className="text-3xl font-semibold tracking-[-0.03em]">
                Halaman ini masih kosong.
              </p>
              <p className="mt-2 text-[#14213d]/70">
                Tulis catatan pertamamu lewat formulir.
              </p>
            </div>
          )}

          <ul>
            {notes.data?.map((note: Note) => {
              const date = new Date(note.createdAt);
              const deleting =
                deleteNote.isPending && deleteNote.variables === note.id;

              return (
                <li
                  key={note.id}
                  className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-4 border-b border-[#14213d]/15 py-6 hover:bg-[#f7f8fa] sm:grid-cols-[6rem_minmax(0,1fr)] md:pl-8"
                >
                  <time dateTime={note.createdAt}>
                    <span className="block text-4xl font-light leading-none tracking-tighter tabular-nums sm:text-5xl">
                      {dayOnly.format(date)}
                    </span>
                    <span className="mt-2 block text-xs font-medium text-[#14213d]/70">
                      {monthYear.format(date)}
                    </span>
                  </time>

                  <div>
                    <p className="whitespace-pre-wrap wrap-break-word text-lg leading-relaxed">
                      {note.text}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-end gap-1">
                      {confirmId === note.id ? (
                        <>
                          <span className="mr-auto text-sm">
                            Hapus catatan ini?
                          </span>
                          <button
                            type="button"
                            autoFocus
                            onClick={() => setConfirmId(null)}
                            disabled={deleting}
                            className={textButton}
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteNote.mutate(note.id)}
                            disabled={deleteNote.isPending}
                            className={`min-h-10 bg-[#a30d25] px-4 text-sm font-semibold text-white hover:bg-[#800a1d] disabled:opacity-50 ${focusRing}`}
                          >
                            {deleting ? "Menghapus..." : "Ya, hapus"}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmId(note.id)}
                          className={`${textButton} -mr-3 text-[#a30d25]`}
                        >
                          Hapus
                        </button>
                      )}
                    </div>

                    {deleteNote.isError && deleteNote.variables === note.id && (
                      <p role="alert" className="mt-2 text-sm text-[#a30d25]">
                        Gagal menghapus: {deleteNote.error.message}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
};

export default NotesPage;