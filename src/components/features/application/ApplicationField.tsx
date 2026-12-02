"use client";

import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button, Checkbox, Field, FieldError, Input, RadioGroup, Select, Textarea } from "@/components/ui";
import { currencies } from "@/constants/currencies";
import { useI18n } from "@/hooks/useI18n";
import { countryOptions } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { FormField } from "@/model/application";
import { MAX_REPEATER_ROWS } from "@/services/application.service";

type Values = Record<string, unknown>;

export interface ApplicationFieldProps {
  field: FormField;
  /** Values of the record holding the field (section, or repeater row). */
  values: Values;
  /** Update one key of `values` (field name or `${name}__na`). */
  onChange: (name: string, value: unknown) => void;
  readOnly: boolean;
  /** Errors keyed by full path ("cofounders.0.email"). */
  errors: Record<string, string>;
  /** Path prefix for nested repeater fields ("cofounders.0."). */
  prefix?: string;
  /** Repeater row operations (top-level only). */
  onAddRow?: (name: string) => void;
  onRemoveRow?: (name: string, index: number) => void;
}

/** Renders any application form field type from the schema (port of the standalone `qt`). */
export function ApplicationField({ field, values, onChange, readOnly, errors, prefix = "", onAddRow, onRemoveRow }: ApplicationFieldProps) {
  const { t, locale } = useI18n();
  const path = `${prefix}${field.name}`;
  const id = `f-${path}`;
  const raw = values[field.name];
  const value = raw === undefined || raw === null ? "" : String(raw);
  const error = errors[path];
  const label = field.label[locale];

  if (field.type === "checkbox")
    return (
      <div>
        <Checkbox
          id={id}
          variant="card"
          checked={raw === true}
          disabled={readOnly}
          required={field.required}
          label={label}
          onCheckedChange={(checked) => onChange(field.name, checked)}
        />
        <FieldError>{error}</FieldError>
      </div>
    );

  if (field.type === "yesno")
    return (
      <div>
        <RadioGroup
          name={path}
          legend={label}
          required={field.required}
          disabled={readOnly}
          value={value}
          onChange={(v) => onChange(field.name, v)}
          options={[
            { value: "yes", label: t.common.yes },
            { value: "no", label: t.common.no },
          ]}
          error={!!error}
        />
        <FieldError>{error}</FieldError>
      </div>
    );

  if (field.type === "repeater") {
    const rows = Array.isArray(raw) ? (raw as Values[]) : [];
    return (
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{label}</legend>
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {rows.map((row, index) => (
              <motion.div
                key={index}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="grid gap-3 rounded-lg border border-sand-200 bg-sand-50 p-4 sm:grid-cols-2"
              >
                {(field.fields ?? []).map((sub) => (
                  <div key={sub.name} className={cn(sub.type === "textarea" && "sm:col-span-2")}>
                    <ApplicationField
                      field={sub}
                      values={row}
                      readOnly={readOnly}
                      errors={errors}
                      prefix={`${field.name}.${index}.`}
                      onChange={(name, v) => {
                        const next = rows.map((r, i) => (i === index ? { ...r, [name]: v } : r));
                        onChange(field.name, next);
                      }}
                    />
                  </div>
                ))}
                {!readOnly && (
                  <div className="sm:col-span-2">
                    <Button variant="danger" onClick={() => onRemoveRow?.(field.name, index)}>
                      {t.apply.removeItem}
                    </Button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {!readOnly && rows.length < MAX_REPEATER_ROWS && (
            <Button variant="secondary" leftIcon={<Plus className="h-4 w-4" />} onClick={() => onAddRow?.(field.name)}>
              {t.apply.addItem}
            </Button>
          )}
        </div>
      </fieldset>
    );
  }

  const unknown = !!field.allowUnknown && values[`${field.name}__na`] === true;
  const options =
    field.type === "select"
      ? (field.options ?? []).map((o) => ({ value: o.value, label: o.label[locale] }))
      : field.type === "country"
        ? countryOptions(locale)
        : field.type === "currency"
          ? currencies.map((c) => ({ value: c.code, label: `${c.code} · ${c.name}` }))
          : null;

  let control;
  if (options)
    control = (
      <Select
        options={options}
        value={value}
        onChange={(v) => onChange(field.name, v)}
        placeholder={t.common.select}
        searchPlaceholder={t.common.search}
        disabled={readOnly}
      />
    );
  else if (field.type === "textarea")
    control = (
      <Textarea
        name={path}
        value={value}
        maxLength={field.max}
        showCount={!readOnly && !!field.max && field.max >= 400}
        disabled={readOnly}
        onChange={(e) => onChange(field.name, e.target.value)}
      />
    );
  else
    control = (
      <Input
        name={path}
        type={{ number: "number", email: "email", url: "url", tel: "tel" }[field.type as string] ?? "text"}
        value={unknown ? "" : value}
        maxLength={field.max}
        min={field.type === "number" ? 0 : undefined}
        disabled={readOnly || unknown}
        onChange={(e) => onChange(field.name, e.target.value)}
      />
    );

  return (
    <div>
      <Field id={id} label={label} required={field.required} help={field.help?.[locale]} error={error}>
        {control}
      </Field>
      {field.allowUnknown && (
        <Checkbox
          className="mt-1.5 text-xs"
          checked={unknown}
          disabled={readOnly}
          label={t.apply.na}
          onCheckedChange={(checked) => onChange(`${field.name}__na`, checked)}
        />
      )}
    </div>
  );
}
