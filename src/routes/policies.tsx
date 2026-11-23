import { createFileRoute } from "@tanstack/react-router";
import { PageHero, PageShell } from "@/components/page-shell";
import { useStorefrontData } from "@/lib/storefront-state";

export const Route = createFileRoute("/policies")({
  head: () => ({ meta: [{ title: "Store Policies — Brand Zone" }] }),
  component: PoliciesPage,
});

const policyFields = [
  ["Shipping information", "shippingInformation"],
  ["Returns", "returnPolicy"],
  ["Refunds", "refundPolicy"],
  ["Terms and conditions", "termsAndConditions"],
  ["Privacy policy", "privacyPolicy"],
  ["Customer support", "supportInformation"],
] as const;

function PoliciesPage() {
  const { data } = useStorefrontData();
  const policies = data?.settings;

  return (
    <PageShell>
      <PageHero title="Store Policies" subtitle={policies?.storeName || "Brand Zone"} />
      <div className="mx-auto max-w-4xl space-y-8 px-6 py-12 md:px-8">
        {!policies && (
          <p role="status" className="text-sm text-muted-foreground">
            Store policies are currently unavailable.
          </p>
        )}
        {policies &&
          policyFields.map(([label, key]) => (
            <section key={key} className="border-b border-brand-dark/15 pb-6">
              <h2 className="text-2xl uppercase">{label}</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-brand-dark/75">
                {policies[key] || "Please contact the store for details."}
              </p>
            </section>
          ))}
      </div>
    </PageShell>
  );
}
