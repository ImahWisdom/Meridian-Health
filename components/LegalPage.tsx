import { PageHeader } from "./ui";

export default function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: [string, string[]][] }) {
  return (
    <>
      <PageHeader title={title} body={intro} />
      <article className="container-x max-w-3xl py-14 lg:py-20">
        <p className="rounded-lg bg-sage-50 p-4 text-sm text-muted">This is sample text for a fictional clinic, written for a portfolio project. Replace it with reviewed legal text before using it for a real service.</p>
        {sections.map(([h, ps], i) => (
          <section key={h} className="mt-10">
            <h2 className="font-display text-2xl font-semibold">{i + 1}. {h}</h2>
            {ps.map((p) => <p key={p} className="mt-3 leading-relaxed text-muted">{p}</p>)}
          </section>
        ))}
      </article>
    </>
  );
}
