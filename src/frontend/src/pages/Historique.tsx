import { Skeleton } from "@/components/ui/skeleton";
import { Receipt } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  PAYMENT_BADGE_CLASS,
  PAYMENT_LABELS,
  getPaymentMethodKey,
  useSales,
} from "../hooks/useQueries";
import type { PaymentMethodKey } from "../hooks/useQueries";

function formatFCFA(amount: number) {
  return `${new Intl.NumberFormat("fr-FR").format(amount)} FCFA`;
}

function formatDate(timestamp: bigint) {
  const date = new Date(Number(timestamp) / 1_000_000);
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const FILTER_OPTIONS: { key: PaymentMethodKey | "all"; label: string }[] = [
  { key: "all", label: "Tous" },
  { key: "wave", label: "Wave" },
  { key: "mtnMoney", label: "MTN" },
  { key: "orangeMoney", label: "Orange" },
  { key: "moovMoney", label: "MOOV" },
  { key: "cash", label: "Cash" },
];

export function Historique() {
  const { data: sales, isLoading } = useSales();
  const [filter, setFilter] = useState<PaymentMethodKey | "all">("all");

  const sorted = (sales ?? [])
    .slice()
    .sort((a, b) => Number(b.date) - Number(a.date));
  const filtered =
    filter === "all"
      ? sorted
      : sorted.filter((s) => getPaymentMethodKey(s.paymentMethod) === filter);
  const totalAmount = filtered.reduce((sum, s) => sum + s.totalAmount, 0);

  const byMethod = (sales ?? []).reduce(
    (acc, s) => {
      const key = getPaymentMethodKey(s.paymentMethod) as PaymentMethodKey;
      acc[key] = (acc[key] ?? 0) + s.totalAmount;
      return acc;
    },
    {} as Record<PaymentMethodKey, number>,
  );

  return (
    <div className="flex flex-col gap-0 pb-safe">
      <div className="bg-primary px-4 pt-14 pb-6">
        <h1 className="font-display text-2xl font-bold text-primary-foreground">
          Historique
        </h1>
        <p className="text-primary-foreground/60 text-sm mt-0.5">
          {(sales ?? []).length} transactions
        </p>
      </div>

      <div className="px-4 pt-4 flex flex-col gap-4">
        {Object.keys(byMethod).length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {(Object.entries(byMethod) as [PaymentMethodKey, number][]).map(
              ([key, amount]) => (
                <div
                  key={key}
                  className="bg-card rounded-xl p-3 shadow-xs text-center"
                >
                  <p
                    className={`text-xs px-2 py-0.5 rounded-full font-medium inline-block mb-1.5 ${PAYMENT_BADGE_CLASS[key]}`}
                  >
                    {PAYMENT_LABELS[key]}
                  </p>
                  <p className="font-bold text-xs text-foreground">
                    {formatFCFA(amount)}
                  </p>
                </div>
              ),
            )}
          </div>
        )}

        <div className="overflow-x-auto scrollbar-hide -mx-4 px-4">
          <div className="flex gap-2 pb-1">
            {FILTER_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.key}
                data-ocid="historique.tab"
                onClick={() => setFilter(opt.key)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  filter === opt.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground border border-border"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length > 0 && (
          <div className="flex justify-between items-center px-1">
            <span className="text-sm text-muted-foreground">
              {filtered.length} transaction(s)
            </span>
            <span className="font-semibold text-sm text-foreground">
              {formatFCFA(totalAmount)}
            </span>
          </div>
        )}

        {isLoading ? (
          <div
            className="flex flex-col gap-3"
            data-ocid="historique.loading_state"
          >
            {["sk0", "sk1", "sk2", "sk3", "sk4", "sk5"].map((k) => (
              <Skeleton key={k} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            data-ocid="historique.empty_state"
            className="text-center py-16 text-muted-foreground"
          >
            <Receipt className="w-12 h-12 mx-auto mb-3 opacity-25" />
            <p className="font-medium">Aucune transaction</p>
            <p className="text-sm mt-1">Les ventes apparaîtront ici</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((sale, i) => {
              const pmKey = getPaymentMethodKey(
                sale.paymentMethod,
              ) as PaymentMethodKey;
              return (
                <motion.div
                  key={String(sale.id)}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  data-ocid={`historique.item.${i + 1}`}
                  className="bg-card rounded-xl px-4 py-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {sale.productName}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatDate(sale.date)}
                      </p>
                      {sale.customerNote && (
                        <p className="text-xs text-muted-foreground mt-0.5 italic truncate">
                          "{sale.customerNote}"
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <p className="font-bold text-sm text-foreground">
                        {formatFCFA(sale.totalAmount)}
                      </p>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${PAYMENT_BADGE_CLASS[pmKey]}`}
                      >
                        {PAYMENT_LABELS[pmKey]}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ×{String(sale.quantity)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
