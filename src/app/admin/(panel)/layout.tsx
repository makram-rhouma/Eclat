import { AdminShell } from "@/components/admin/AdminShell";
import { requireStaff } from "@/lib/auth";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireStaff();
  return (
    <AdminShell role={session.role} name={session.name}>
      {children}
    </AdminShell>
  );
}
