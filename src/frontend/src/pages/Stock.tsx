import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend.d";
import {
  useAddProduct,
  useCategories,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
} from "../hooks/useQueries";

function formatFCFA(amount: number) {
  return `${new Intl.NumberFormat("fr-FR").format(amount)} FCFA`;
}

const CATEGORIES = [
  "Alimentation",
  "Boissons",
  "Produits ménagers",
  "Hygiène",
  "Autres",
];

interface ProductFormData {
  name: string;
  category: string;
  price: string;
  quantity: string;
  minStock: string;
  unit: string;
}

const emptyForm: ProductFormData = {
  name: "",
  category: "",
  price: "",
  quantity: "",
  minStock: "5",
  unit: "",
};

export function Stock() {
  const { data: products, isLoading } = useProducts();
  const { data: categories } = useCategories();
  const addProduct = useAddProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [form, setForm] = useState<ProductFormData>(emptyForm);
  const [filterCat, setFilterCat] = useState<string>("all");

  const allCategories = ["all", ...(categories ?? []), ...CATEGORIES].filter(
    (v, i, arr) => arr.indexOf(v) === i,
  );

  const filtered = (products ?? []).filter(
    (p) => filterCat === "all" || p.category === filterCat,
  );

  function openAdd() {
    setForm(emptyForm);
    setEditProduct(null);
    setShowForm(true);
  }

  function openEdit(p: Product) {
    setForm({
      name: p.name,
      category: p.category,
      price: String(p.price),
      quantity: String(p.quantity),
      minStock: String(p.minStock),
      unit: p.unit,
    });
    setEditProduct(p);
    setShowForm(true);
  }

  async function handleSubmit() {
    if (
      !form.name ||
      !form.price ||
      !form.quantity ||
      !form.unit ||
      !form.category
    ) {
      toast.error("Veuillez remplir tous les champs");
      return;
    }
    const data = {
      name: form.name,
      category: form.category,
      price: Number.parseFloat(form.price),
      quantity: BigInt(Math.floor(Number.parseFloat(form.quantity))),
      minStock: BigInt(Math.floor(Number.parseFloat(form.minStock) || 5)),
      unit: form.unit,
    };
    try {
      if (editProduct) {
        await updateProduct.mutateAsync({ id: editProduct.id, ...data });
        toast.success("Produit mis à jour");
      } else {
        await addProduct.mutateAsync(data);
        toast.success("Produit ajouté");
      }
      setShowForm(false);
    } catch {
      toast.error("Une erreur est survenue");
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteProduct.mutateAsync(deleteId);
      toast.success("Produit supprimé");
    } catch {
      toast.error("Impossible de supprimer");
    }
    setDeleteId(null);
  }

  const isPending = addProduct.isPending || updateProduct.isPending;

  return (
    <div className="flex flex-col gap-0 pb-safe">
      <div className="bg-primary px-4 pt-14 pb-6">
        <h1 className="font-display text-2xl font-bold text-primary-foreground">
          Gestion du stock
        </h1>
        <p className="text-primary-foreground/60 text-sm mt-0.5">
          {(products ?? []).length} produits
        </p>
      </div>

      <div className="px-4 pt-4 flex flex-col gap-4">
        <div className="flex gap-2">
          <div className="flex-1 overflow-x-auto scrollbar-hide">
            <div className="flex gap-2 pb-1">
              {allCategories.slice(0, 6).map((cat) => (
                <button
                  type="button"
                  key={cat}
                  data-ocid="stock.tab"
                  onClick={() => setFilterCat(cat)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    filterCat === cat
                      ? "bg-primary text-primary-foreground"
                      : "bg-card text-muted-foreground border border-border"
                  }`}
                >
                  {cat === "all" ? "Tous" : cat}
                </button>
              ))}
            </div>
          </div>
          <Button
            data-ocid="stock.open_modal_button"
            onClick={openAdd}
            size="sm"
            className="shrink-0 rounded-full gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Ajouter
          </Button>
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-3" data-ocid="stock.loading_state">
            {["sk0", "sk1", "sk2", "sk3", "sk4"].map((k) => (
              <Skeleton key={k} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            data-ocid="stock.empty_state"
            className="text-center py-16 text-muted-foreground"
          >
            <Package className="w-12 h-12 mx-auto mb-3 opacity-25" />
            <p className="font-medium">Aucun produit</p>
            <p className="text-sm mt-1">Ajoutez votre premier produit</p>
          </div>
        ) : (
          <AnimatePresence>
            <div className="flex flex-col gap-3">
              {filtered.map((product, i) => {
                const isLow = product.quantity <= product.minStock;
                return (
                  <motion.div
                    key={String(product.id)}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    data-ocid={`stock.item.${i + 1}`}
                    className={`bg-card rounded-xl p-4 shadow-xs border ${isLow ? "border-destructive/30 bg-destructive/4" : "border-transparent"}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm text-foreground">
                            {product.name}
                          </p>
                          {isLow && (
                            <AlertTriangle className="w-3.5 h-3.5 text-destructive shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {product.category} · {product.unit}
                        </p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-sm font-bold text-primary">
                            {formatFCFA(product.price)}
                          </span>
                          <span
                            className={`text-xs font-medium px-2 py-0.5 rounded-full ${isLow ? "bg-destructive/15 text-destructive" : "bg-primary/10 text-primary"}`}
                          >
                            {String(product.quantity)} {product.unit}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        <button
                          type="button"
                          data-ocid={`stock.edit_button.${i + 1}`}
                          onClick={() => openEdit(product)}
                          className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`stock.delete_button.${i + 1}`}
                          onClick={() => setDeleteId(product.id)}
                          className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center text-destructive hover:bg-destructive/20 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        )}
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent
          data-ocid="stock.dialog"
          className="max-w-sm mx-auto rounded-2xl"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              {editProduct ? "Modifier le produit" : "Nouveau produit"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="space-y-1.5">
              <Label>Nom du produit</Label>
              <Input
                data-ocid="stock.input"
                placeholder="Ex: Riz 25kg"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Catégorie</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
              >
                <SelectTrigger data-ocid="stock.select">
                  <SelectValue placeholder="Choisir une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Prix (FCFA)</Label>
                <Input
                  type="number"
                  placeholder="500"
                  value={form.price}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, price: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Unité</Label>
                <Input
                  placeholder="kg, L, pièce"
                  value={form.unit}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, unit: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Quantité</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, quantity: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Stock min.</Label>
                <Input
                  type="number"
                  placeholder="5"
                  value={form.minStock}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, minStock: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                data-ocid="stock.cancel_button"
                variant="outline"
                className="flex-1"
                onClick={() => setShowForm(false)}
              >
                Annuler
              </Button>
              <Button
                data-ocid="stock.submit_button"
                className="flex-1"
                onClick={handleSubmit}
                disabled={isPending}
              >
                {isPending
                  ? "Enregistrement..."
                  : editProduct
                    ? "Modifier"
                    : "Ajouter"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent
          data-ocid="stock.modal"
          className="max-w-sm mx-auto rounded-2xl"
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce produit?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le produit sera définitivement
              supprimé du stock.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="stock.cancel_button">
              Annuler
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="stock.confirm_button"
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
