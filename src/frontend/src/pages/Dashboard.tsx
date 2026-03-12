import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Package, ShoppingBag, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import {
  PAYMENT_BADGE_CLASS,
  PAYMENT_LABELS,
  getPaymentMethodKey,
  useLowStockProducts,
  useSales,
  useTodayStats,
} from "../hooks/useQueries";
import type { PaymentMethodKey } from "../hooks/useQueries";

function formatFCFA(amount: number) {
  return `${new Intl.NumberFormat("fr-FR", { style: "decimal", maximumFractionDigits: 0 }).format(amount)} FCFA`;
}

function formatDate(timestamp: bigint) {
  const date = new Date(Number(timestamp) / 1_000_000);
  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useTodayStats();
  const { data: sales, isLoading: salesLoading } = useSales();
  const { data: lowStock } = useLowStockProducts();

  const recentSales =
    sales
      ?.slice()
      .sort((a, b) => Number(b.date) - Number(a.date))
      .slice(0, 8) ?? [];

  const statCards = [
    {
      label: "Ventes aujourd'hui",
      value: stats ? String(stats.count) : "0",
      suffix: "ventes",
      icon: ShoppingBag,
      color: "text-primary",
      bg: "bg-primary/8",
    },
    {
      label: "Revenus du jour",
      value: stats ? formatFCFA(stats.revenue) : "0 FCFA",
      suffix: "",
      icon: TrendingUp,
      color: "text-accent-foreground",
      bg: "bg-accent/10",
    },
    {
      label: "Valeur du stock",
      value: stats ? formatFCFA(stats.inventoryValue) : "0 FCFA",
      suffix: "",
      icon: Package,
      color: "text-primary",
      bg: "bg-primary/8",
    },
    {
      label: "Stock bas",
      value: lowStock ? String(lowStock.length) : "0",
      suffix: "produits",
      icon: AlertTriangle,
      color: "text-destructive",
      bg: "bg-destructive/8",
    },
  ];

  return (
    <div className="flex flex-col gap-5 pb-safe">
      <div className="bg-primary px-4 pt-14 pb-6">
        <p className="text-primary-foreground/70 text-sm font-medium">
          Bonjour 👋
        </p>
        <h1 className="font-display text-2xl font-bold text-primary-foreground mt-0.5">
          Tableau de bord
        </h1>
      </div>

      <div className="px-4 flex flex-col gap-5">
        <div data-ocid="dashboard.section" className="grid grid-cols-2 gap-3">
          {statCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.35 }}
              className="bg-card rounded-xl p-4 shadow-card"
            >
              {statsLoading ? (
                <>
                  <Skeleton className="h-8 w-8 rounded-lg mb-3" />
                  <Skeleton className="h-5 w-20 mb-1" />
                  <Skeleton className="h-3 w-16" />
                </>
              ) : (
                <>
                  <div
                    className={`w-9 h-9 rounded-lg ${card.bg} flex items-center justify-center mb-3`}
                  >
                    <card.icon
                      className={`w-5 h-5 ${card.color}`}
                      strokeWidth={1.8}
                    />
                  </div>
                  <p className="font-display font-bold text-lg text-foreground leading-tight">
                    {card.value}
                  </p>
                  {card.suffix && (
                    <p className="text-muted-foreground text-xs">
                      {card.suffix}
                    </p>
                  )}
                  <p className="text-muted-foreground text-xs mt-1 leading-tight">
                    {card.label}
                  </p>
                </>
              )}
            </motion.div>
          ))}
        </div>

        {lowStock && lowStock.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-destructive/8 border border-destructive/20 rounded-xl p-4 flex gap-3 items-start"
          >
            <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-destructive">
                Stock bas détecté
              </p>
              <p className="text-xs text-destructive/80 mt-0.5">
                {lowStock
                  .slice(0, 3)
                  .map((p) => p.name)
                  .join(", ")}
                {lowStock.length > 3 ? ` et ${lowStock.length - 3} autres` : ""}
              </p>
            </div>
          </motion.div>
        )}

        <div>
          <h2 className="font-display font-semibold text-base text-foreground mb-3">
            Ventes récentes
          </h2>
          {salesLoading ? (
            <div
              className="flex flex-col gap-2"
              data-ocid="dashboard.loading_state"
            >
              {["sk0", "sk1", "sk2", "sk3"].map((k) => (
                <Skeleton key={k} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : recentSales.length === 0 ? (
            <div
              data-ocid="dashboard.empty_state"
              className="text-center py-10 text-muted-foreground"
            >
              <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Aucune vente pour le moment</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {recentSales.map((sale, i) => {
                const pmKey = getPaymentMethodKey(
                  sale.paymentMethod,
                ) as PaymentMethodKey;
                return (
                  <motion.div
                    key={String(sale.id)}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    data-ocid={`dashboard.item.${i + 1}`}
                    className="bg-card rounded-xl px-4 py-3 shadow-xs flex items-center gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-foreground truncate">
                        {sale.productName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(sale.date)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <p className="font-semibold text-sm text-foreground">
                        {formatFCFA(sale.totalAmount)}
                      </p>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${PAYMENT_BADGE_CLASS[pmKey]}`}
                      >
                        {PAYMENT_LABELS[pmKey]}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="text-center py-4 text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Construit avec ❤️ via{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </footer>
      </div>
    </div>
  );
}
