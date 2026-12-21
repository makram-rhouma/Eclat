"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { ActionState } from "@/features/admin/helpers";

/**
 * Comme useActionState, sans la réinitialisation automatique de React après chaque action :
 * en cas d'erreur la saisie (y compris les <select>) est conservée ; onSuccess décide quoi vider.
 */
export function useFormAction(fn: (prev: ActionState, fd: FormData) => Promise<ActionState>, onSuccess?: (form: HTMLFormElement) => void) {
  const [state, setState] = useState<ActionState>({});
  const [pending, start] = useTransition();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    start(async () => {
      const res = await fn(state, fd);
      setState(res);
      if (res.ok) onSuccess?.(form);
    });
  };
  return [state, onSubmit, pending] as const;
}
