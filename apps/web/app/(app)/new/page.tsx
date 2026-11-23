import type { Metadata } from "next";
import { connection } from "next/server";
import { EARLIEST_TIME_ZONE, todayIn } from "@countmein/core";
import { CreatePlanForm } from "@/components/CreatePlanForm";
import { PageTitle } from "@/components/kit";
import { currencyOptions } from "@/lib/currency";

export const metadata: Metadata = { title: "Start a plan" };

export default async function NewPlanPage() {
  await connection();
  return (
    <section>
      <PageTitle eyebrow="New plan" title="What are we planning?" sub="Give it a name and a rough window. Your friends tell you which days work." />
      <div className="mt-8">
        <CreatePlanForm today={todayIn(EARLIEST_TIME_ZONE)} currencies={currencyOptions()} />
      </div>
    </section>
  );
}
