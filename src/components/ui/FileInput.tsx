"use client";

import { Paperclip, X } from "lucide-react";
import { useId, useRef, useState, type DragEvent } from "react";
import { cn } from "@/lib/utils";

export interface FileInputProps {
  accept?: string;
  onChange: (file: File | null) => void;
  file: File | null;
  buttonLabel: string;
  dropLabel?: string;
  clearLabel?: string;
  id?: string;
  disabled?: boolean;
  "aria-describedby"?: string;
}

/** Drop zone + file button (single file). The file is never uploaded in the demo. */
export function FileInput({ accept, onChange, file, buttonLabel, dropLabel, clearLabel = "Remove", id: idProp, disabled, ...aria }: FileInputProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    if (!disabled) onChange(e.dataTransfer.files?.[0] ?? null);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={cn(
        "flex min-h-[2.75rem] items-center gap-3 rounded-md border border-dashed border-sand-200 bg-white px-3 py-2 text-sm transition-colors",
        over && "border-forest-600 bg-forest-50",
      )}
    >
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        {...aria}
      />
      {file ? (
        <>
          <Paperclip aria-hidden className="h-4 w-4 flex-none text-forest-700" />
          <span className="min-w-0 flex-1 truncate">{file.name}</span>
          <button
            type="button"
            onClick={() => {
              onChange(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            aria-label={clearLabel}
            className="rounded p-1 text-charcoal-500 hover:bg-sand-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </>
      ) : (
        <>
          <label htmlFor={id} className="cursor-pointer rounded border border-sand-200 px-2.5 py-1 text-xs font-semibold text-forest-800 hover:bg-forest-50">
            {buttonLabel}
          </label>
          {dropLabel && <span className="text-xs text-charcoal-500">{dropLabel}</span>}
        </>
      )}
    </div>
  );
}
