import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";

/**
 * Runs a form's save. While it is on its way `saving` is true, so the button
 * can't send it twice; if it doesn't arrive `failed` is true and the form keeps
 * what was typed. (`<form action>` would clear the fields either way.)
 */
export function useSave() {
  const [saving, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function save(work: () => Promise<unknown>, onSaved?: () => void) {
    setFailed(false);
    startTransition(async () => {
      try {
        await work();
      } catch (error) {
        // An action that saved and then sent us to another page.
        unstable_rethrow(error);
        setFailed(true);
        return;
      }
      onSaved?.();
    });
  }

  return { saving, failed, save };
}
