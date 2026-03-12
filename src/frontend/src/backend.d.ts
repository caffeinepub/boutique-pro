import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type PaymentMethod = {
    __kind__: "cash";
    cash: CurrencyCode;
} | {
    __kind__: "wave";
    wave: CurrencyCode;
} | {
    __kind__: "moovMoney";
    moovMoney: CurrencyCode;
} | {
    __kind__: "orangeMoney";
    orangeMoney: CurrencyCode;
} | {
    __kind__: "mtnMoney";
    mtnMoney: CurrencyCode;
};
export type SaleId = bigint;
export type ProductId = bigint;
export interface Sale {
    id: SaleId;
    customerNote?: string;
    paymentMethod: PaymentMethod;
    date: bigint;
    productId: ProductId;
    productName: string;
    totalAmount: number;
    quantity: bigint;
    unitPrice: number;
}
export type CurrencyCode = string;
export interface UserProfile {
    name: string;
}
export interface Product {
    id: ProductId;
    name: string;
    unit: string;
    minStock: bigint;
    quantity: bigint;
    category: string;
    price: number;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addProduct(name: string, category: string, price: number, quantity: bigint, minStock: bigint, unit: string): Promise<ProductId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createSale(productId: ProductId, quantity: bigint, unitPrice: number, paymentMethod: PaymentMethod, customerNote: string | null): Promise<SaleId>;
    deleteProduct(id: ProductId): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCategories(): Promise<Array<string>>;
    getLowStockProducts(): Promise<Array<Product>>;
    getProductById(id: ProductId): Promise<Product>;
    getProducts(): Promise<Array<Product>>;
    getSales(): Promise<Array<Sale>>;
    getSalesByDateRange(startDate: bigint, endDate: bigint): Promise<Array<Sale>>;
    getSalesByPaymentMethod(paymentMethod: PaymentMethod): Promise<Array<Sale>>;
    getTodayRevenue(): Promise<number>;
    getTodaySalesCount(): Promise<bigint>;
    getTopSellingProducts(): Promise<Array<Product>>;
    getTotalInventoryValue(): Promise<number>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateProduct(id: ProductId, name: string, category: string, price: number, quantity: bigint, minStock: bigint, unit: string): Promise<void>;
    updateProductQuantity(id: ProductId, quantity: bigint): Promise<void>;
}
