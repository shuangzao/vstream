"use client";
import { useState, type ReactNode } from "react";
import { Button, Modal } from "@/shared/components/ui";

/** Tombol hapus dengan dialog konfirmasi (bukan confirm bawaan browser). */
export function ConfirmSubmit({
  children,
  title,
  description,
  confirmLabel = "Hapus",
  action,
  hidden,
}: {
  children: ReactNode;
  title: string;
  description: string;
  confirmLabel?: string;
  action: (formData: FormData) => Promise<void>;
  hidden?: Record<string, string>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant="danger" onClick={() => setOpen(true)}>
        {children}
      </Button>
      <Modal isOpen={open} onOpenChange={setOpen} title={title}>
        <p>{description}</p>
        <form
          action={action}
          style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}
        >
          {Object.entries(hidden ?? {}).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Batal
          </Button>
          <Button type="submit" variant="danger">
            {confirmLabel}
          </Button>
        </form>
      </Modal>
    </>
  );
}
