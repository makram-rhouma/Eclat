"use client";

import { Printer } from "lucide-react";
import { useAdminI18n } from "@/i18n/admin/client";

export function PrintButton() {
  const { t } = useAdminI18n();
  return (
    <button type="button" onClick={() => window.print()} className="a-btn">
      <Printer className="size-4" /> {t.order.print}
    </button>
  );
}
