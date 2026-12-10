"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { Button, Field, FileInput, Input, Select, useToast } from "@/components/ui";
import { documentKindOptions } from "@/data/application-form";
import { useI18n } from "@/hooks/useI18n";
import type { Application } from "@/model/application";
import { addDocument, removeDocument } from "@/store/actions/application.actions";
import { useAppDispatch } from "@/store/hooks";

export interface DocumentsSectionProps {
  app: Application;
  readOnly: boolean;
}

/** Supporting materials list + add form (file name only, or a secure link). */
export function DocumentsSection({ app, readOnly }: DocumentsSectionProps) {
  const { t, locale } = useI18n();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const [kind, setKind] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [kindError, setKindError] = useState(false);

  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!kind) return setKindError(true);
    setBusy(true);
    const result = await dispatch(addDocument({ kind, url, file }));
    setBusy(false);
    if (!result.ok) return toast(t.apply.uploadErrors[result.error], { kind: "error" });
    toast(t.common.saved, { kind: "success" });
    setKind("");
    setFile(null);
    setUrl("");
  };

  return (
    <>
      {app.docs.length === 0 ? (
        <p className="text-sm text-charcoal-500">{t.apply.noDocs}</p>
      ) : (
        <ul className="divide-y divide-sand-200 rounded-lg border border-sand-200 bg-white">
          <AnimatePresence initial={false}>
            {app.docs.map((doc) => (
              <motion.li
                key={doc.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-forest-900">{documentKindOptions.find((k) => k.value === doc.kind)?.label[locale]}</p>
                  {doc.url ? (
                    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="break-all text-forest-700 underline">
                      {doc.url}
                    </a>
                  ) : doc.downloadUrl ? (
                    <a href={doc.downloadUrl} className="break-all text-forest-700 underline">
                      {doc.name} · {Math.ceil((doc.size ?? 0) / 1024)} KB
                    </a>
                  ) : (
                    <span className="break-all text-charcoal-700">{`${doc.name} · ${Math.ceil((doc.size ?? 0) / 1024)} KB`}</span>
                  )}
                </div>
                {!readOnly && (
                  <Button variant="danger" onClick={() => dispatch(removeDocument(doc.id))}>
                    {t.apply.removeItem}
                  </Button>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
      {!readOnly && (
        <form onSubmit={onSubmit} className="mt-6 grid gap-4 rounded-lg border border-sand-200 bg-white p-5 sm:grid-cols-2" noValidate>
          <Field className="sm:col-span-2" label={t.apply.documentKind} required error={kindError ? t.apply.fieldErrors.required : undefined}>
            <Select
              options={documentKindOptions.map((o) => ({ value: o.value, label: o.label[locale] }))}
              value={kind}
              onChange={(v) => {
                setKind(v);
                setKindError(false);
              }}
              placeholder={t.common.select}
            />
          </Field>
          <Field label={t.apply.upload} hint={t.apply.fileRules}>
            <FileInput
              accept=".pdf,.docx,.pptx,.xlsx,.png,.jpg,.jpeg"
              file={file}
              onChange={setFile}
              buttonLabel={t.apply.upload}
              dropLabel={locale === "fr" ? "ou glissez un fichier ici" : "or drop a file here"}
              clearLabel={t.apply.removeItem}
            />
          </Field>
          <Field label={t.apply.orLink} hint="https://…">
            <Input type="url" placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} />
          </Field>
          <div className="sm:col-span-2">
            <Button type="submit" loading={busy}>
              {t.apply.addItem}
            </Button>
          </div>
        </form>
      )}
    </>
  );
}
