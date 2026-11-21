"use client";

import type { ReactNode } from "react";
import { Alert } from "./alert";
import { Button } from "./button";
import { Dialog } from "./dialog";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  loading?: boolean;
  /** Error from the last attempt (e.g. a 409 explanation), shown inside the dialog. */
  error?: ReactNode;
  /** Extra content under the error, e.g. a link to resolve the conflict. */
  errorAction?: ReactNode;
}

/** Every destructive action goes through this dialog. */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Delete",
  loading = false,
  error,
  errorAction,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      role="alertdialog"
      busy={loading}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={loading} autoFocus>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-sm text-slate-600">
        <div>{description}</div>
        {error && (
          <Alert>
            <div>{error}</div>
            {errorAction && <div className="mt-2">{errorAction}</div>}
          </Alert>
        )}
      </div>
    </Dialog>
  );
}
