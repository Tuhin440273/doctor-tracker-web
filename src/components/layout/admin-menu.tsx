"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentAdmin, useLogout } from "@/hooks/api/use-auth";

export function AdminMenu() {
  const router = useRouter();
  const { data: admin, isLoading } = useCurrentAdmin();
  const logout = useLogout();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSettled: (_data, error) => {
        if (error) toast.error("Could not reach the server, but you have been signed out locally.");
        else toast.success("Signed out");
        router.replace("/login");
        router.refresh();
      },
    });
  };

  return (
    <div className="flex items-center gap-3 border-t border-slate-200 p-4">
      {isLoading || !admin ? (
        <>
          <Skeleton className="size-9 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        </>
      ) : (
        <>
          <Avatar name={admin.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">{admin.name}</p>
            <p className="truncate text-xs text-slate-500">{admin.email}</p>
          </div>
        </>
      )}
      <Button
        variant="ghost"
        size="icon"
        onClick={handleLogout}
        loading={logout.isPending}
        aria-label="Sign out"
        title="Sign out"
      >
        {!logout.isPending && <LogOut className="size-4" aria-hidden />}
      </Button>
    </div>
  );
}
