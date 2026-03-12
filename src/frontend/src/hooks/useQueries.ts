import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { PaymentMethod, Product, Sale } from "../backend.d";
import { useActor } from "./useActor";

export type PaymentMethodKey =
  | "wave"
  | "mtnMoney"
  | "orangeMoney"
  | "moovMoney"
  | "cash";

const CURRENCY = "XOF";

export function makePaymentMethod(key: PaymentMethodKey): PaymentMethod {
  switch (key) {
    case "wave":
      return { __kind__: "wave", wave: CURRENCY };
    case "mtnMoney":
      return { __kind__: "mtnMoney", mtnMoney: CURRENCY };
    case "orangeMoney":
      return { __kind__: "orangeMoney", orangeMoney: CURRENCY };
    case "moovMoney":
      return { __kind__: "moovMoney", moovMoney: CURRENCY };
    case "cash":
      return { __kind__: "cash", cash: CURRENCY };
  }
}

export function getPaymentMethodKey(pm: PaymentMethod): PaymentMethodKey {
  return pm.__kind__ as PaymentMethodKey;
}

export const PAYMENT_LABELS: Record<PaymentMethodKey, string> = {
  wave: "Wave",
  mtnMoney: "MTN Money",
  orangeMoney: "Orange Money",
  moovMoney: "MOOV Money",
  cash: "Cash",
};

export const PAYMENT_BADGE_CLASS: Record<PaymentMethodKey, string> = {
  wave: "wave-badge",
  mtnMoney: "mtn-badge",
  orangeMoney: "orange-badge",
  moovMoney: "moov-badge",
  cash: "cash-badge",
};

export function useProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLowStockProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["lowStockProducts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLowStockProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSales() {
  const { actor, isFetching } = useActor();
  return useQuery<Sale[]>({
    queryKey: ["sales"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSales();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTodayStats() {
  const { actor, isFetching } = useActor();
  return useQuery<{ count: bigint; revenue: number; inventoryValue: number }>({
    queryKey: ["todayStats"],
    queryFn: async () => {
      if (!actor) return { count: BigInt(0), revenue: 0, inventoryValue: 0 };
      const [count, revenue, inventoryValue] = await Promise.all([
        actor.getTodaySalesCount(),
        actor.getTodayRevenue(),
        actor.getTotalInventoryValue(),
      ]);
      return { count, revenue, inventoryValue };
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCategories() {
  const { actor, isFetching } = useActor();
  return useQuery<string[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCategories();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      category: string;
      price: number;
      quantity: bigint;
      minStock: bigint;
      unit: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addProduct(
        data.name,
        data.category,
        data.price,
        data.quantity,
        data.minStock,
        data.unit,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
      qc.invalidateQueries({ queryKey: ["lowStockProducts"] });
      qc.invalidateQueries({ queryKey: ["todayStats"] });
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      name: string;
      category: string;
      price: number;
      quantity: bigint;
      minStock: bigint;
      unit: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateProduct(
        data.id,
        data.name,
        data.category,
        data.price,
        data.quantity,
        data.minStock,
        data.unit,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["lowStockProducts"] });
      qc.invalidateQueries({ queryKey: ["todayStats"] });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteProduct(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["lowStockProducts"] });
      qc.invalidateQueries({ queryKey: ["todayStats"] });
    },
  });
}

export function useCreateSale() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      productId: bigint;
      quantity: bigint;
      unitPrice: number;
      paymentMethod: PaymentMethodKey;
      customerNote: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createSale(
        data.productId,
        data.quantity,
        data.unitPrice,
        makePaymentMethod(data.paymentMethod),
        data.customerNote || null,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sales"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["lowStockProducts"] });
      qc.invalidateQueries({ queryKey: ["todayStats"] });
    },
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}
