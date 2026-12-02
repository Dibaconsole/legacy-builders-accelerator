import { Alert } from "@/components/ui";
import type { LegalSection } from "@/model/common";
import { SimplePage } from "./SimplePage";

/** Privacy policy / terms layout with the "draft for legal review" warning. */
export function LegalDocument({ title, draftNotice, sections }: { title: string; draftNotice: string; sections: LegalSection[] }) {
  return (
    <SimplePage title={title} narrow>
      <Alert variant="warn">{draftNotice}</Alert>
      <div className="prose-lb mt-6">
        {sections.map((s) => (
          <section key={s.h}>
            <h2 className="font-semibold text-forest-900">{s.h}</h2>
            <p className="text-charcoal-700">{s.p}</p>
          </section>
        ))}
      </div>
    </SimplePage>
  );
}
