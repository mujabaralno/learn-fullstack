import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "../types";
import { api, getMe } from "../lib/api";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: user, isPending } = useQuery<User | null>({
    queryKey: ["me"],
    queryFn: () => getMe(),
    retry: false,
    refetchOnWindowFocus: false,
  });

  const logout = useMutation({
    mutationFn: () => api("/logout", { method: "POST" }),
    onSuccess: () => {
      queryClient.setQueryData(["me"], null);
      navigate("/login", { replace: true });
    },
  });

  if (isPending) return null;

  if (!user) {
    return null
  }

  return (
    <header className="bg-[#14213d] px-6 py-4 text-white">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4">
        <p className="min-w-0 break-all text-base">
          <span className="text-white/70">Halo, </span>
          <span className="font-semibold">{user.email}</span>
        </p>

        <button
          type="button"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          className="border border-white/50 px-5 py-2 text-sm font-semibold hover:bg-white hover:text-[#14213d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white active:bg-white/80 active:text-[#14213d] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {logout.isPending ? "Keluar..." : "Keluar"}
        </button>

        {logout.isError && (
          <p role="alert" className="w-full text-sm text-red-200">
            {logout.error.message}
          </p>
        )}
      </div>
    </header>
  );
};

export default Header;
