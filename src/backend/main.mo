import Runtime "mo:core/Runtime";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Float "mo:core/Float";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Type Definitions
  public type ProductId = Nat;
  public type SaleId = Nat;
  public type CurrencyCode = Text;

  public type PaymentMethod = {
    #wave : CurrencyCode;
    #mtnMoney : CurrencyCode;
    #orangeMoney : CurrencyCode;
    #moovMoney : CurrencyCode;
    #cash : CurrencyCode;
  };

  public type Product = {
    id : ProductId;
    name : Text;
    category : Text;
    price : Float;
    quantity : Nat;
    minStock : Nat;
    unit : Text;
  };

  public type Sale = {
    id : SaleId;
    productId : ProductId;
    productName : Text;
    quantity : Nat;
    unitPrice : Float;
    totalAmount : Float;
    paymentMethod : PaymentMethod;
    date : Int;
    customerNote : ?Text;
  };

  public type UserProfile = {
    name : Text;
  };

  // ProductId and SaleId Generators
  var nextProductId : ProductId = 1;
  var nextSaleId : SaleId = 1;

  // Persistent Data Structures
  let products = Map.empty<ProductId, Product>();
  let sales = Map.empty<SaleId, Sale>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Authorization system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  module Product {
    public func compare(p1 : Product, p2 : Product) : Order.Order {
      Nat.compare(p1.id, p2.id);
    };
  };

  module Sale {
    public func compare(s1 : Sale, s2 : Sale) : Order.Order {
      Nat.compare(s1.id, s2.id);
    };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Product Management
  public shared ({ caller }) func addProduct(name : Text, category : Text, price : Float, quantity : Nat, minStock : Nat, unit : Text) : async ProductId {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };

    let product : Product = {
      id = nextProductId;
      name;
      category;
      price;
      quantity;
      minStock;
      unit;
    };

    products.add(nextProductId, product);
    nextProductId += 1;
    product.id;
  };

  public shared ({ caller }) func updateProduct(id : ProductId, name : Text, category : Text, price : Float, quantity : Nat, minStock : Nat, unit : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };

    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?_) {
        let updatedProduct : Product = {
          id;
          name;
          category;
          price;
          quantity;
          minStock;
          unit;
        };
        products.add(id, updatedProduct);
      };
    };
  };

  public shared ({ caller }) func deleteProduct(id : ProductId) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };

    if (not products.containsKey(id)) {
      Runtime.trap("Product not found");
    };
    products.remove(id);
  };

  public query ({ caller }) func getProducts() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view products");
    };
    products.values().toArray().sort();
  };

  public query ({ caller }) func getProductById(id : ProductId) : async Product {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view products");
    };
    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  // Stock Management
  public shared ({ caller }) func updateProductQuantity(id : ProductId, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update stock");
    };

    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) {
        let updatedProduct : Product = {
          id = product.id;
          name = product.name;
          category = product.category;
          price = product.price;
          quantity;
          minStock = product.minStock;
          unit = product.unit;
        };
        products.add(id, updatedProduct);
      };
    };
  };

  public query ({ caller }) func getLowStockProducts() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stock information");
    };
    products.values().toArray().filter(func(product) { product.quantity <= product.minStock }).sort();
  };

  // Sales Management
  public shared ({ caller }) func createSale(productId : ProductId, quantity : Nat, unitPrice : Float, paymentMethod : PaymentMethod, customerNote : ?Text) : async SaleId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create sales");
    };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) {
        if (quantity > product.quantity) {
          Runtime.trap("Insufficient stock");
        };

        let sale : Sale = {
          id = nextSaleId;
          productId;
          productName = product.name;
          quantity;
          unitPrice;
          totalAmount = unitPrice * quantity.toFloat();
          paymentMethod;
          date = Time.now();
          customerNote;
        };

        sales.add(nextSaleId, sale);

        let updatedProduct : Product = {
          id = product.id;
          name = product.name;
          category = product.category;
          price = product.price;
          quantity = product.quantity - quantity;
          minStock = product.minStock;
          unit = product.unit;
        };
        products.add(productId, updatedProduct);

        nextSaleId += 1;
        sale.id;
      };
    };
  };

  public query ({ caller }) func getSales() : async [Sale] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view sales");
    };
    sales.values().toArray().sort();
  };

  public query ({ caller }) func getSalesByPaymentMethod(paymentMethod : PaymentMethod) : async [Sale] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view sales");
    };
    sales.values().toArray().filter(func(sale) { sale.paymentMethod == paymentMethod }).sort();
  };

  public query ({ caller }) func getSalesByDateRange(startDate : Int, endDate : Int) : async [Sale] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view sales");
    };
    sales.values().toArray().filter(func(sale) { sale.date >= startDate and sale.date <= endDate }).sort();
  };

  // Statistics (User-level access required for business data)
  public query ({ caller }) func getTodaySalesCount() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view statistics");
    };
    let today = Time.now();
    let oneDayNanos = 24 * 60 * 60 * 1_000_000_000;
    let startOfDay = today - (today % oneDayNanos);
    sales.values().toArray().filter(func(sale) { sale.date >= startOfDay }).size();
  };

  public query ({ caller }) func getTodayRevenue() : async Float {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view statistics");
    };
    let today = Time.now();
    let oneDayNanos = 24 * 60 * 60 * 1_000_000_000;
    let startOfDay = today - (today % oneDayNanos);
    var revenue : Float = 0.0;
    for (sale in sales.values()) {
      if (sale.date >= startOfDay) {
        revenue += sale.totalAmount;
      };
    };
    revenue;
  };

  public query ({ caller }) func getTotalInventoryValue() : async Float {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view statistics");
    };
    var total : Float = 0.0;
    for (product in products.values()) {
      total += product.price * product.quantity.toFloat();
    };
    total;
  };

  public query ({ caller }) func getTopSellingProducts() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view statistics");
    };
    let productSales = Map.empty<ProductId, Nat>();
    for (sale in sales.values()) {
      let currentQty = switch (productSales.get(sale.productId)) {
        case (null) { 0 };
        case (?qty) { qty };
      };
      productSales.add(sale.productId, currentQty + sale.quantity);
    };

    products.values().toArray().sort(func(p1, p2) {
      let qty1 = switch (productSales.get(p1.id)) {
        case (null) { 0 };
        case (?qty) { qty };
      };
      let qty2 = switch (productSales.get(p2.id)) {
        case (null) { 0 };
        case (?qty) { qty };
      };
      Nat.compare(qty2, qty1);
    });
  };

  // Category Management
  public query ({ caller }) func getCategories() : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view categories");
    };
    Set.fromArray(products.values().toArray().map(func(product) { product.category })).toArray();
  };
};
