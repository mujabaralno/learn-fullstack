import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { createNote } from "../lib/api";

const NoteForm = () => {
  const [text, setText] = useState("");
  const queryClient = useQueryClient();

  const addNote = useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      setText("");
      return queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    addNote.mutate(text.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 flex flex-col items-start gap-3">
      <label htmlFor="note" className="text-sm font-semibold">
        Catatan baru
      </label>
      <textarea
        id="note"
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        required
        className="w-full resize-y border-b-2 border-[#14213d]/30 bg-transparent py-2 text-lg leading-relaxed hover:border-[#14213d]/60 focus:border-[#14213d] focus:outline-none focus-visible:bg-[#14213d]/5"
      />
      <button
        type="submit"
        disabled={addNote.isPending || !text.trim()}
        className="bg-[#14213d] px-6 py-3 text-sm font-semibold text-white hover:bg-[#233763] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c8102e] active:bg-black disabled:cursor-not-allowed disabled:opacity-60"
      >
        {addNote.isPending ? "Menyimpan..." : "Simpan catatan"}
      </button>
      {addNote.isError && (
        <p role="alert" className="border-l-4 border-[#c8102e] pl-3 text-sm text-[#a30d25]">
          {addNote.error.message}
        </p>
      )}
    </form>
  );
};

export default NoteForm;