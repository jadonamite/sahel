import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { loadCheck } from "../../../server/check";
import { ReportView } from "../../../ui/ReportView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Quote check · Sahel", robots: { index: false, follow: false } };

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const check = await loadCheck(id);
  if (!check) notFound();
  return <ReportView check={check} />;
}
