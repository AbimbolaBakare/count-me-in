import type { Metadata } from "next";
import { connection } from "next/server";
import { CreatePlanForm } from "@/components/CreatePlanForm";
import { currencyOptions } from "@/lib/currency";
import { EARLIEST_TIME_ZONE, todayIn } from "@countmein/core";

export const metadata: Metadata = { title: "Start a plan" };

export default async function NewPlanPage() {
  await connection();
  const today = todayIn(EARLIEST_TIME_ZONE);
  return (
    <section>
      <h1 className="text-3xl font-extrabold tracking-tight">Start a plan</h1>
      <p className="mt-2 text-base text-muted">Pick the dates it could happen. Friends tell you which work.</p>
      <div className="mt-8">
        <CreatePlanForm today={today} currencies={currencyOptions()} />
      </div>
    </section>
  );
}
