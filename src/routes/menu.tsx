import { createFileRoute } from "@tanstack/react-router";
import { OrderMenuView } from "@/components/cafe/order-menu-view";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      {
        title: "Menü · Sipariş Ekranı",
      },
      {
        name: "description",
        content: "Kafenin güncel ürünlerini inceleyin ve sepetten sipariş verin.",
      },
    ],
  }),
  component: MenuOrderPage,
});

function MenuOrderPage() {
  return (
    <OrderMenuView
      title="Kafe Menüsü"
      subtitle="Güncel ürünleri seçin ve sepeti oluşturun"
      defaultTableNumber="1"
      showTableSelector={true}
    />
  );
}
