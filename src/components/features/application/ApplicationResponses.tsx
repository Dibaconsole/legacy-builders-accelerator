"use client";

import type { ReactNode } from "react";
import { Stagger, StaggerItem } from "@/components/motion";
import { TextLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { applicationSections, documentKindOptions } from "@/data/application-form";
import { useI18n } from "@/hooks/useI18n";
import { countryName } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Application, FormField } from "@/model/application";
import { isFieldVisible } from "@/services/application.service";

export interface ApplicationResponsesProps {
  app: Application;
  /** Show "Edit" links to each form section (applicant review page). */
  editable: boolean;
}

/** Read-only summary of every application section (review page and admin detail). */
export function ApplicationResponses({ app, editable }: ApplicationResponsesProps) {
  const { t, locale, href } = useI18n();

  const renderValue = (field: FormField, value: unknown, values: Record<string, unknown>): ReactNode => {
    if (field.allowUnknown && values[`${field.name}__na`] === true)
      return <em className="text-charcoal-500">{t.apply.na}</em>;
    if (value === undefined || value === null || value === "") return <span className="text-charcoal-500">-</span>;
    switch (field.type) {
      case "checkbox":
        return value ? "✓" : "-";
      case "yesno":
        return value === "yes" ? t.common.yes : t.common.no;
      case "select":
        return field.options?.find((o) => o.value === value)?.label[locale] ?? String(value);
      case "country":
        return countryName(value, locale);
      case "repeater":
        if (!Array.isArray(value)) return null;
        return (
          <ul className="space-y-2">
            {value.map((row: Record<string, unknown>, i) => (
              <li key={i} className="rounded border border-sand-200 p-2">
                {(field.fields ?? []).map((sub) => (
                  <div key={sub.name}>
                    <span className="text-charcoal-500">{sub.label[locale]}:</span> {renderValue(sub, row[sub.name], row)}
                  </div>
                ))}
              </li>
            ))}
          </ul>
        );
      default:
        return <span className="whitespace-pre-wrap">{String(value)}</span>;
    }
  };

  return (
    <Stagger className="space-y-6" step={0.04}>
      {applicationSections.map((section, index) => {
        const values = app.responses[section.key] ?? {};
        return (
          <StaggerItem key={section.key}>
            <section className="rounded-xl border border-sand-200 bg-white p-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-forest-900">
                  {index + 1}. {section.title[locale]}
                </h2>
                {editable && (
                  <TextLink href={href(routes.applyForm(section.key))} className="text-sm">
                    {t.common.edit}
                  </TextLink>
                )}
              </div>
              {section.key === "documents" ? (
                app.docs.length ? (
                  <ul className="space-y-1 text-sm">
                    {app.docs.map((doc) => (
                      <li key={doc.id}>
                        <span className="font-medium">
                          {documentKindOptions.find((k) => k.value === doc.kind)?.label[locale]}:
                        </span>{" "}
                        {doc.url ?? doc.name}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-charcoal-500">{t.apply.noDocs}</p>
                )
              ) : (
                <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                  {section.fields
                    .filter((f) => isFieldVisible(f, values))
                    .map((field) => (
                      <div key={field.name} className={cn((field.type === "textarea" || field.type === "repeater") && "sm:col-span-2")}>
                        <dt className="font-medium text-charcoal-500">{field.label[locale]}</dt>
                        <dd className="mt-0.5 text-charcoal-900">{renderValue(field, values[field.name], values)}</dd>
                      </div>
                    ))}
                </dl>
              )}
            </section>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}
