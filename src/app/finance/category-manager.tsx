"use client";

import { useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Chips } from "@/components/ui/chips";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SaveError } from "@/components/save-error";
import { useSave } from "@/components/use-save";
import type { Category } from "@/db/schema";
import type { BucketName } from "@/lib/finance";
import { useT } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import { addCategory, deleteCategory } from "./actions";
import { BUCKET_COLOR } from "./bucket-color";

const BUCKETS: BucketName[] = ["needs", "wants", "savings"];

/** The categories in their budget buckets, and a way to add one. */
export function CategoryManager({ categories }: { categories: Category[] }) {
  const t = useT();
  const formRef = useRef<HTMLFormElement>(null);
  const { saving, failed, save } = useSave();
  const [inUse, setInUse] = useState<string | null>(null);

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setInUse(null);
    save(
      () => addCategory(data),
      () => formRef.current?.reset()
    );
  }

  function handleDelete(category: Category) {
    if (!window.confirm(t.finance.deleteCategoryConfirm(category.name))) return;
    setInUse(null);
    save(async () => {
      const result = await deleteCategory(category.id);
      if (!result.ok) setInUse(category.name);
    });
  }

  return (
    <div className="space-y-5">
      {categories.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.finance.noCategoriesYet}</p>
      ) : (
        <div className="space-y-3">
          {BUCKETS.map((bucket) => {
            const inBucket = categories.filter((c) => c.bucket === bucket);
            if (inBucket.length === 0) return null;
            return (
              <section key={bucket}>
                <h3 className="mb-1.5 flex items-center gap-2 text-sm text-muted-foreground">
                  <span aria-hidden className={cn("size-2.5 rounded-full", BUCKET_COLOR[bucket])} />
                  {t.enums.bucket[bucket]}
                </h3>
                <ul className="flex flex-wrap gap-1.5">
                  {inBucket.map((category) => (
                    <li
                      key={category.id}
                      className="inline-flex items-center rounded-full border-[1.5px] border-input pl-3.5 text-sm font-semibold"
                    >
                      {category.name}
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-muted-foreground hover:text-destructive"
                        aria-label={t.finance.deleteCategory(category.name)}
                        disabled={saving}
                        onClick={() => handleDelete(category)}
                      >
                        <X />
                      </Button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
      {inUse && <SaveError>{t.finance.categoryInUse(inUse)}</SaveError>}
      {failed && <SaveError>{t.finance.saveFailed}</SaveError>}

      <form ref={formRef} onSubmit={handleAdd} className="space-y-4 border-t pt-4">
        <div className="space-y-1.5">
          <Label htmlFor="category-name">{t.finance.categoryName}</Label>
          <Input id="category-name" name="name" placeholder={t.finance.categoryNamePlaceholder} required />
        </div>
        <Chips<BucketName>
          name="bucket"
          label={t.finance.bucket}
          options={BUCKETS.map((value) => ({ value, label: t.enums.bucket[value] }))}
          defaultValue="needs"
          required
        />
        <Button type="submit" variant="outline" disabled={saving}>
          {t.finance.addCategory}
        </Button>
      </form>
    </div>
  );
}
