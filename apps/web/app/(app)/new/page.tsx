import type { Metadata } from "next";
import { connection } from "next/server";
import { EARLIEST_TIME_ZONE, todayIn } from "@countmein/core";
import { CreatePlanForm } from "@/components/CreatePlanForm";
import { PageHead } from "@/components/kit";
import { currencyOptions } from "@/lib/currency";

export const metadata: Metadata = { title: "Start a plan" };

export default async function NewPlanPage() {
  await connection();
  return (
    <section>
      <PageHead back={{ href: "/", label: "Close", icon: "close" }} number="___" title="New plan" />
      <div className="mt-6">
        <CreatePlanForm earliest={todayIn(EARLIEST_TIME_ZONE)} currencies={currencyOptions()} />
      </div>
    </section>
  );
}
