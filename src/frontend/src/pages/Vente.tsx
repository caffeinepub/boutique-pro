import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  PAYMENT_BADGE_CLASS,
  PAYMENT_LABELS,
  useCreateSale,
  useProducts,
} from "../hooks/useQueries";
import type { PaymentMethodKey } from "../hooks/useQueries";

function formatFCFA(amount: number) {
  return `${new Intl.NumberFormat("fr-FR").format(amount)} FCFA`;
}

const PAYMENT_METHODS: {
  key: PaymentMethodKey;
  label: string;
  icon: string;
}[] = [
  { key: "wave", label: "Wave", icon: "🌊" },
  { key: "mtnMoney", label: "MTN Money", icon: "📶" },
  { key: "orangeMoney", label: "Orange Money", icon: "🍊" },
  { key: "moovMoney", label: "MOOV Money", icon: "💚" },
  { key: "cash", label: "Cash", icon: "💵" },
];

export function Vente() {
  const { data: products } = useProducts();
  const createSale = useCreateSale();

  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [quantity, setQuantity] = useState("1");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodKey>("cash");
  const [customerNote, setCustomerNote] = useState("");
  const [success, setSuccess] = useState(false);

  const selectedProduct = useMemo(
    () => products?.find((p) => String(p.id) === selectedProductId),
    [products, selectedProductId],
  );

  const qty = Math.max(1, Number.parseInt(quantity) || 1);
  const total = selectedProduct ? selectedProduct.price * qty : 0;
  const stockOk = selectedProduct
    ? selectedProduct.quantity >= BigInt(qty)
    : false;

  async function handleSubmit() {
    if (!selectedProduct) {
      toast.error("Sélectionnez un produit");
      return;
    }
    if (!stockOk) {
      toast.error("Stock insuffisant");
      return;
    }
    if (qty <= 0) {
      toast.error("Quantité invalide");
      return;
    }
    try {
      await createSale.mutateAsync({
        productId: selectedProduct.id,
        quantity: BigInt(qty),
        unitPrice: selectedProduct.price,
        paymentMethod,
        customerNote,
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setSelectedProductId("");
        setQuantity("1");
        setCustomerNote("");
        setPaymentMethod("cash");
      }, 2200);
      toast.success("Vente enregistrée!");
    } catch {
      toast.error("Erreur lors de la vente");
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 gap-4">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className="flex flex-col items-center gap-4 text-center"
        >
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-foreground">
              Vente validée!
            </p>
            <p className="text-muted-foreground mt-1">
              {formatFCFA(total)} via {PAYMENT_LABELS[paymentMethod]}
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0 pb-safe">
      <div className="bg-primary px-4 pt-14 pb-6">
        <h1 className="font-display text-2xl font-bold text-primary-foreground">
          Nouvelle vente
        </h1>
        <p className="text-primary-foreground/60 text-sm mt-0.5">
          Enregistrez une transaction
        </p>
      </div>

      <div className="px-4 pt-5 flex flex-col gap-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="space-y-1.5"
        >
          <Label className="text-sm font-semibold">Produit</Label>
          <Select
            value={selectedProductId}
            onValueChange={setSelectedProductId}
          >
            <SelectTrigger data-ocid="vente.select" className="h-12">
              <SelectValue placeholder="Sélectionner un produit" />
            </SelectTrigger>
            <SelectContent>
              {(products ?? []).map((p) => (
                <SelectItem key={String(p.id)} value={String(p.id)}>
                  <span>{p.name}</span>
                  <span className="ml-2 text-muted-foreground text-xs">
                    — {formatFCFA(p.price)}/{p.unit} · Stock:{" "}
                    {String(p.quantity)}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedProduct && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="bg-primary/6 rounded-lg px-3 py-2 flex justify-between text-sm"
            >
              <span className="text-muted-foreground">Prix unitaire</span>
              <span className="font-semibold text-primary">
                {formatFCFA(selectedProduct.price)}
              </span>
            </motion.div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-1.5"
        >
          <Label className="text-sm font-semibold">Quantité</Label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-ocid="vente.secondary_button"
              onClick={() =>
                setQuantity((q) => String(Math.max(1, Number.parseInt(q) - 1)))
              }
              className="w-10 h-10 rounded-lg bg-muted text-foreground font-bold text-lg flex items-center justify-center active:scale-95 transition-transform"
            >
              −
            </button>
            <Input
              data-ocid="vente.input"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="text-center h-10 text-base font-bold flex-1"
            />
            <button
              type="button"
              data-ocid="vente.secondary_button"
              onClick={() => setQuantity((q) => String(Number.parseInt(q) + 1))}
              className="w-10 h-10 rounded-lg bg-muted text-foreground font-bold text-lg flex items-center justify-center active:scale-95 transition-transform"
            >
              +
            </button>
          </div>
          {selectedProduct && !stockOk && (
            <p
              className="text-xs text-destructive font-medium"
              data-ocid="vente.error_state"
            >
              Stock insuffisant (disponible: {String(selectedProduct.quantity)})
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="space-y-2"
        >
          <Label className="text-sm font-semibold">Moyen de paiement</Label>
          <div className="grid grid-cols-3 gap-2">
            {PAYMENT_METHODS.slice(0, 3).map((pm) => (
              <button
                type="button"
                key={pm.key}
                data-ocid="vente.toggle"
                onClick={() => setPaymentMethod(pm.key)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                  paymentMethod === pm.key
                    ? `border-primary bg-primary/6 ${PAYMENT_BADGE_CLASS[pm.key]}`
                    : "border-border bg-card text-muted-foreground"
                }`}
              >
                <span className="text-xl">{pm.icon}</span>
                <span className="text-xs font-medium leading-tight text-center">
                  {pm.label}
                </span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {PAYMENT_METHODS.slice(3).map((pm) => (
              <button
                type="button"
                key={pm.key}
                data-ocid="vente.toggle"
                onClick={() => setPaymentMethod(pm.key)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                  paymentMethod === pm.key
                    ? `border-primary bg-primary/6 ${PAYMENT_BADGE_CLASS[pm.key]}`
                    : "border-border bg-card text-muted-foreground"
                }`}
              >
                <span className="text-xl">{pm.icon}</span>
                <span className="text-xs font-medium">{pm.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-1.5"
        >
          <Label className="text-sm font-semibold">
            Note client{" "}
            <span className="font-normal text-muted-foreground">
              (optionnel)
            </span>
          </Label>
          <Textarea
            data-ocid="vente.textarea"
            placeholder="Remarque ou information sur le client..."
            value={customerNote}
            onChange={(e) => setCustomerNote(e.target.value)}
            className="resize-none h-16 text-sm"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="flex flex-col gap-3"
        >
          {selectedProduct && (
            <div className="bg-primary rounded-xl px-5 py-4 flex justify-between items-center">
              <span className="text-primary-foreground/70 font-medium">
                Total à payer
              </span>
              <span className="font-display text-2xl font-bold text-primary-foreground">
                {formatFCFA(total)}
              </span>
            </div>
          )}
          <Button
            data-ocid="vente.submit_button"
            size="lg"
            className="w-full h-12 text-base font-semibold gap-2 rounded-xl"
            onClick={handleSubmit}
            disabled={createSale.isPending || !selectedProduct || !stockOk}
          >
            <ShoppingCart className="w-5 h-5" />
            {createSale.isPending ? "Enregistrement..." : "Valider la vente"}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
