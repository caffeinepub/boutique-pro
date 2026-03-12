import { Button } from "@/components/ui/button";
import { Loader2, ShoppingCart, Store, TrendingUp, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function LoginScreen() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/90 to-primary flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-sm flex flex-col items-center gap-8"
      >
        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center shadow-lg">
            <Store className="w-10 h-10 text-white" strokeWidth={1.5} />
          </div>
          <div className="text-center">
            <h1 className="font-display text-4xl font-bold text-white tracking-tight">
              Boutique Pro
            </h1>
            <p className="text-white/70 mt-1 font-body text-sm">
              Gestion de stock & paiements
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="w-full grid grid-cols-3 gap-3">
          {[
            { icon: ShoppingCart, label: "Stock" },
            { icon: TrendingUp, label: "Ventes" },
            { icon: Wallet, label: "Paiements" },
          ].map(({ icon: Icon, label }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.08, duration: 0.4 }}
              className="flex flex-col items-center gap-2 bg-white/10 rounded-xl p-3"
            >
              <Icon className="w-5 h-5 text-white/90" strokeWidth={1.5} />
              <span className="text-white/80 text-xs font-medium">{label}</span>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="w-full flex flex-col gap-3"
        >
          <Button
            data-ocid="login.primary_button"
            size="lg"
            onClick={login}
            disabled={isLoggingIn}
            className="w-full bg-white text-primary hover:bg-white/90 font-semibold text-base h-13 rounded-xl shadow-lg"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Connexion...
              </>
            ) : (
              "Se connecter"
            )}
          </Button>
          <p className="text-center text-white/50 text-xs">
            Accès réservé aux administrateurs autorisés
          </p>
        </motion.div>

        {/* Payment logos */}
        <div className="flex gap-3 items-center">
          {["Wave", "MTN", "Orange", "MOOV", "Cash"].map((p) => (
            <span key={p} className="text-white/40 text-xs font-medium">
              {p}
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
