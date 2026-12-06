import Icon from "./Icon";
import type { Faq as FaqItem } from "@/lib/data";

export default function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((i) => (
        <details key={i.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-left text-[17px] font-medium [&::-webkit-details-marker]:hidden">
            {i.q}
            <Icon name="chevron-down" className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">{i.a}</p>
        </details>
      ))}
    </div>
  );
}

export const faqJsonLd = (items: FaqItem[]) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) });
