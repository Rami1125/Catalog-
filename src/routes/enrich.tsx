import { createFileRoute } from "@tanstack/react-router";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { KnowledgeEnrichmentWorkspace } from "@/components/admin/KnowledgeEnrichmentWorkspace";
import { getLobbyProducts } from "@/lib/lobby.functions";
import type { Product } from "@/lib/sku";

export const Route = createFileRoute("/enrich")({
  head: () => ({
    meta: [
      { title: "העשרת ידע 5 שלבים — מילון_לוגסטי | ח. סבן חומרי בניין" },
      {
        name: "description",
        content:
          "מנוע העשרת ידע טכני ב-5 שלבים עם חיפוש תקנים ודפי יצרן, נרמול סלנג וערבית, בקרת משקל 5 טון והצלבת מק״טים מול מילון_לוגסטי.",
      },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  loader: async () => {
    try {
      const res = await getLobbyProducts();
      return {
        products: res.products,
        source: res.source,
      };
    } catch {
      return {
        products: [] as Product[],
        source: "fallback",
      };
    }
  },
  component: EnrichRoutePage,
});

function EnrichRoutePage() {
  const { products, source } = Route.useLoaderData();

  return (
    <AdminAuthGate
      title="העשרת ידע 5 שלבים — מילון_לוגסטי"
      subtitle="חיבור מוגן להרצת מחקר תקנים וכתיבה דו-כיוונית לגליון Google Sheets"
    >
      <KnowledgeEnrichmentWorkspace initialProducts={products} initialSource={source} />
    </AdminAuthGate>
  );
}
