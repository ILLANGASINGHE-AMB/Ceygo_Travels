import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminConsole } from "@/components/admin/AdminConsole";

export const dynamic = "force-dynamic";

export default async function OgyecAdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/ogyec/login");
  }
  return <AdminConsole initialSession={session} />;
}
