import { Toaster } from "@/components/ui/sonner";
import {
  History,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  ShoppingCart,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { LoginScreen } from "./components/LoginScreen";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useAddProduct, useProducts } from "./hooks/useQueries";
import { Dashboard } from "./pages/Dashboard";
import { Historique } from "./pages/Historique";
import { Stock } from "./pages/Stock";
import { Vente } from "./pages/Vente";

const SEED_PRODUCTS = [
  {
    name: "Riz 25kg",
    category: "Alimentation",
    price: 18500,
    quantity: BigInt(50),
    minStock: BigInt(10),
    unit: "sac",
  },
  {
    name: "Huile 5L",
    category: "Alimentation",
    price: 6500,
    quantity: BigInt(30),
    minStock: BigInt(8),
    unit: "bidon",
  },
  {
    name: "Savon Lux",
    category: "Hygiène",
    price: 500,
    quantity: BigInt(120),
    minStock: BigInt(20),
    unit: "pièce",
  },
  {
    name: "Sucre 1kg",
    category: "Alimentation",
    price: 800,
    quantity: BigInt(80),
    minStock: BigInt(15),
    unit: "kg",
  },
  {
    name: "Tomate concentrée",
    category: "Alimentation",
    price: 350,
    quantity: BigInt(60),
    minStock: BigInt(12),
    unit: "boîte",
  },
  {
    name: "Eau 1.5L",
    category: "Boissons",
    price: 300,
    quantity: BigInt(4),
    minStock: BigInt(24),
    unit: "bouteille",
  },
];

const TABS = [
  { key: "dashboard", label: "Accueil", icon: LayoutDashboard },
  { key: "stock", label: "Stock", icon: Package },
  { key: "vente", label: "Vente", icon: ShoppingCart },
  { key: "historique", label: "Historique", icon: History },
] as const;

type TabKey = (typeof TABS)[number]["key"];

function SeedData() {
  const { data: products } = useProducts();
  const addProduct = useAddProduct();
  const { actor } = useActor();

  // biome-ignore lint/correctness/useExhaustiveDependencies: addProduct mutation intentionally excluded to avoid infinite loops
  useEffect(() => {
    if (!actor || products === undefined) return;
    if (products.length === 0) {
      let cancelled = false;
      (async () => {
        for (const p of SEED_PRODUCTS) {
          if (cancelled) break;
          try {
            await addProduct.mutateAsync(p);
          } catch {
            // ignore individual failures
          }
        }
      })();
      return () => {
        cancelled = true;
      };
    }
  }, [actor, products]);

  return null;
}

export default function App() {
  const { identity, isInitializing, clear } = useInternetIdentity();
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          </div>
          <p className="text-sm text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return (
      <>
        <LoginScreen />
        <Toaster />
      </>
    );
  }

  const renderPage = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />;
      case "stock":
        return <Stock />;
      case "vente":
        return <Vente />;
      case "historique":
        return <Historique />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SeedData />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-[430px] mx-auto min-h-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <nav
        className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md shadow-nav safe-bottom"
        data-ocid="nav.section"
      >
        <div className="max-w-[430px] mx-auto flex items-center">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                type="button"
                key={tab.key}
                data-ocid={`nav.${tab.key}.link`}
                onClick={() => setActiveTab(tab.key)}
                className="flex-1 flex flex-col items-center gap-1 py-3 transition-colors"
              >
                <div
                  className={`relative flex items-center justify-center w-7 h-7 rounded-xl transition-all ${isActive ? "bg-primary" : ""}`}
                >
                  <tab.icon
                    className={`w-4.5 h-4.5 transition-colors ${isActive ? "text-primary-foreground" : "text-muted-foreground"}`}
                    strokeWidth={isActive ? 2.2 : 1.8}
                  />
                </div>
                <span
                  className={`text-[10px] font-medium transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            data-ocid="nav.logout.button"
            onClick={clear}
            className="flex-none flex flex-col items-center gap-1 py-3 px-3"
          >
            <div className="w-7 h-7 flex items-center justify-center">
              <LogOut
                className="w-4 h-4 text-muted-foreground"
                strokeWidth={1.8}
              />
            </div>
            <span className="text-[10px] text-muted-foreground">Quitter</span>
          </button>
        </div>
      </nav>

      <Toaster />
    </div>
  );
}
