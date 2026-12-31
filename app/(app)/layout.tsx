import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AppProvider from "@/components/app-provider";
import Shell from "@/components/shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return (
    <AppProvider>
      <Shell>{children}</Shell>
    </AppProvider>
  );
}
