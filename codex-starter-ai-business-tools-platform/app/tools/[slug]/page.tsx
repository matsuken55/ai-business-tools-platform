import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DiagnosisForm } from "@/components/DiagnosisForm";
import { getToolBySlug, tools } from "@/lib/tools";

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const tool = getToolBySlug(params.slug);
  if (!tool) return {};

  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    openGraph: {
      title: tool.seoTitle,
      description: tool.seoDescription
    }
  };
}

export default function ToolDetailPage({ params }: { params: { slug: string } }) {
  const tool = getToolBySlug(params.slug);
  if (!tool) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <p className="text-sm font-semibold text-accent">{tool.category}</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight text-ink">{tool.title}</h1>
          <p className="mt-4 leading-8 text-muted">{tool.description}</p>
          <div className="mt-6 rounded-lg border border-line bg-white p-5">
            <h2 className="font-bold text-ink">こんな悩みに</h2>
            <p className="mt-2 text-sm leading-7 text-muted">{tool.problemStatement}</p>
            <p className="mt-4 text-sm leading-7 text-muted">対象: {tool.targetUser}</p>
          </div>
          <div className="mt-5 rounded-lg border border-line bg-white p-5">
            <h2 className="font-bold text-ink">利用シーン</h2>
            <ul className="mt-3 space-y-2 text-sm leading-7 text-muted">
              {tool.useCases.map((useCase) => (
                <li key={useCase}>・{useCase}</li>
              ))}
            </ul>
          </div>
          <div className="mt-5 rounded-lg border border-line bg-white p-5">
            <h2 className="font-bold text-ink">FAQ</h2>
            <div className="mt-3 space-y-4">
              {tool.faqs.map((faq) => (
                <div key={faq.question}>
                  <p className="text-sm font-semibold text-ink">{faq.question}</p>
                  <p className="mt-1 text-sm leading-7 text-muted">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
        <section>
          <DiagnosisForm tool={tool} />
        </section>
      </div>
    </div>
  );
}
