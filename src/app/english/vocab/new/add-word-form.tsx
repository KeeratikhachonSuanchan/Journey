"use client";

import { useRef, useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Chips } from "@/components/ui/chips";
import { Spinner } from "@/components/spinner";
import { addUserWord } from "../../actions";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

type Status = "idle" | "saved" | "duplicate" | "invalid";

export function AddWordForm() {
  const t = useT().english;
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [lastWord, setLastWord] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    const word = (formData.get("word") as string) ?? "";
    setLastWord(word);
    startTransition(async () => {
      const result = await addUserWord(formData);
      if (result.ok) {
        setStatus("saved");
        formRef.current?.reset();
      } else {
        setStatus(result.reason);
      }
    });
  }

  const edited = () => setStatus("idle");

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.addWord}</CardTitle>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={handleSubmit} className="space-y-4">
          <Field id="word" label={t.wordLabel}>
            <Input id="word" name="word" required autoCapitalize="none" autoComplete="off" lang="en" onChange={edited} />
          </Field>
          <Field id="meaning" label={t.meaningLabel}>
            <Input id="meaning" name="meaning" required autoComplete="off" onChange={edited} />
          </Field>
          <Field id="example" label={t.exampleLabel}>
            <Textarea id="example" name="example" required lang="en" onChange={edited} />
          </Field>
          <Chips
            name="level"
            label={t.levelLabel}
            defaultValue="A2"
            options={(["A1", "A2", "B1", "B2"] as const).map((level) => ({ value: level, label: level }))}
          />
          <Field id="pos" label={t.posLabel}>
            <Input id="pos" name="pos" autoCapitalize="none" autoComplete="off" lang="en" />
          </Field>

          <Button type="submit" size="lg" className="w-full" disabled={isPending}>
            {isPending && <Spinner className="size-5 text-current" />}
            {t.addWord}
          </Button>

          <p
            role="status"
            className={cn("font-semibold empty:hidden", status === "saved" ? "text-success" : "text-destructive")}
          >
            {status === "saved" && t.wordSaved}
            {status === "duplicate" && t.duplicateWord(lastWord)}
            {status === "invalid" && t.invalidWord}
          </p>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
