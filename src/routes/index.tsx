import { createFileRoute } from "@tanstack/react-router";
import { OrderMenuView } from "@/components/cafe/order-menu-view";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: "Kafe Menü ve Sipariş",
      },
      {
        name: "description",
        content:
          "Ürünleri inceleyin, sepete ekleyin ve siparişinizi doğrudan gönderin.",
      },
    ],
  }),
  component: HomeOrderPage,
});

function HomeOrderPage() {
  return (
    <OrderMenuView
      title="Menü ve Sipariş"
      subtitle="Ürünleri seçin, sepete ekleyin ve siparişinizi gönderin"
      defaultTableNumber="1"
      showTableSelector={true}
    />
  );
}
