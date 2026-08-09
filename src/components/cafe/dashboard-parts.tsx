import type { CafeOrder, CafeTable, OrderStatus } from "@/lib/cafe-data";
import { statusMeta } from "@/lib/cafe-data";

const statusClass: Record<OrderStatus, string> = {
  bekliyor: "bg-destructive/10 text-destructive border-destructive/30",
  hazirlaniyor: "bg-warning/20 text-warning-foreground border-warning/40",
  servis: "bg-info/10 text-info border-info/30",
  odendi: "bg-success/10 text-success border-success/30",
};

export function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClass[status]}`}
    >
      {status === "bekliyor" && (
        <span className="size-1.5 rounded-full bg-destructive [animation:pulse-soft_1.4s_ease-in-out_infinite]" />
      )}
      {statusMeta[status].label}
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint: string;
  tone?: "default" | "warning" | "success";
}) {
  const toneClass =
    tone === "warning"
      ? "text-destructive"
      : tone === "success"
        ? "text-success"
        : "text-foreground";
  return (
    <div className="card-soft p-5">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className={`mt-2 text-4xl font-bold tracking-tight ${toneClass}`}>{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}

export function OrderRow({ order }: { order: CafeOrder }) {
  const late = order.status !== "odendi" && order.minutesAgo >= 10;
  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4 last:border-0">
      <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
        <span className="text-[10px] font-medium uppercase">Masa</span>
        <span className="text-lg font-bold leading-none">{order.table}</span>
      </div>
      <div className="min-w-40 flex-1">
        <p className="font-semibold">
          {order.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
        </p>
        <p className="text-sm text-muted-foreground">
          Sipariş {order.id} · {order.minutesAgo} dk önce
        </p>
      </div>
      <div className="text-right">
        <p className="text-lg font-bold">{order.total} ₺</p>
        {late && <p className="text-xs font-semibold text-destructive">Gecikti</p>}
      </div>
      <StatusPill status={order.status} />
    </li>
  );
}

export function TableCard({ table }: { table: CafeTable }) {
  const empty = table.openFor === 0;
  return (
    <div
      className={`rounded-xl border p-3 text-center ${
        empty
          ? "border-dashed border-border bg-muted/40 text-muted-foreground"
          : table.openFor >= 45
            ? "border-destructive/40 bg-destructive/10"
            : "border-success/40 bg-success/10"
      }`}
    >
      <p className="text-xs font-medium">Masa</p>
      <p className="text-2xl font-bold leading-tight">{table.no}</p>
      <p className="text-xs">{empty ? "Boş" : `${table.openFor} dk · ${table.tab} ₺`}</p>
    </div>
  );
}
