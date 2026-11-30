
import {
  createContext,
  useState,
  useEffect,
} from "react";

const CartContext = createContext();

// =====================================================
// UNIQUE CART ITEM IDENTIFIER
// =====================================================

const getCartItemKey = (item) => {
  const productId = String(item.product_id ?? item.id);
  const variantId = item.variant_id ?? null;

  return `${productId}_${variantId ?? "default"}`;
};

export function CartProvider({ children }) {

  // =====================================================
  // LOAD CART FROM LOCAL STORAGE
  // =====================================================

  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("peperTasteCart");

      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error("Error loading cart:", error);
      return [];
    }
  });

  // =====================================================
  // SAVE CART TO LOCAL STORAGE
  // =====================================================

  useEffect(() => {
    try {
      localStorage.setItem(
        "peperTasteCart",
        JSON.stringify(cartItems)
      );
    } catch (error) {
      console.error("Error saving cart:", error);
    }
  }, [cartItems]);

  // =====================================================
  // ADD TO CART
  // =====================================================

  const addToCart = (product, quantity = 1) => {
    if (!product) {
      console.error("Product is missing");
      return;
    }

    const addQuantity =
      Number(quantity) > 0 ? Number(quantity) : 1;

    const productId = product.product_id ?? product.id;

    const cartProduct = {
      ...product,

      id: productId,
      product_id: productId,

      variant_id: product.variant_id ?? null,
      weight: product.weight ?? null,

      name: product.name,

      price: Number(product.price) || 0,
      normal_price: Number(
        product.normal_price ?? product.price
      ),

      image: product.image,
      category: product.category || "",

      stock_quantity: Number(
        product.stock_quantity ?? 0
      ),
    };

    const newItemKey = getCartItemKey(cartProduct);

    setCartItems((currentItems) => {

      const existingItem = currentItems.find(
        (item) => getCartItemKey(item) === newItemKey
      );

      // PRODUCT / SAME WEIGHT ALREADY EXISTS

      if (existingItem) {
        return currentItems.map((item) => {
          if (getCartItemKey(item) !== newItemKey) {
            return item;
          }

          const newQuantity =
            Number(item.quantity || 0) + addQuantity;

          const maxStock = Number(
            item.stock_quantity ?? cartProduct.stock_quantity
          );

          return {
            ...item,
            quantity:
              maxStock > 0
                ? Math.min(newQuantity, maxStock)
                : newQuantity,
          };
        });
      }

      // NEW PRODUCT OR DIFFERENT WEIGHT

      return [
        ...currentItems,
        {
          ...cartProduct,
          quantity:
            cartProduct.stock_quantity > 0
              ? Math.min(addQuantity, cartProduct.stock_quantity)
              : addQuantity,
        },
      ];
    });
  };

  // =====================================================
  // REMOVE FROM CART
  // =====================================================

  const removeFromCart = (productId, variantId = undefined) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => {
        const sameProduct =
          String(item.product_id ?? item.id) ===
          String(productId);

        if (!sameProduct) return true;

        // If variant ID is provided, remove only that variant
        if (variantId !== undefined) {
          return String(item.variant_id ?? "") !==
            String(variantId ?? "");
        }

        // Without variant ID, remove all variants of product
        return false;
      })
    );
  };

  // =====================================================
  // INCREASE QUANTITY
  // =====================================================

  const increaseQuantity = (productId, variantId = null) => {
    const targetKey = getCartItemKey({
      id: productId,
      variant_id: variantId,
    });

    setCartItems((currentItems) =>
      currentItems.map((item) => {
        if (getCartItemKey(item) !== targetKey) {
          return item;
        }

        const currentQuantity = Number(item.quantity || 0);
        const stock = Number(item.stock_quantity ?? 0);

        if (stock > 0 && currentQuantity >= stock) {
          return item;
        }

        return {
          ...item,
          quantity: currentQuantity + 1,
        };
      })
    );
  };

  // =====================================================
  // DECREASE QUANTITY
  // =====================================================

  const decreaseQuantity = (productId, variantId = null) => {
    const targetKey = getCartItemKey({
      id: productId,
      variant_id: variantId,
    });

    setCartItems((currentItems) =>
      currentItems
        .map((item) => {
          if (getCartItemKey(item) !== targetKey) {
            return item;
          }

          return {
            ...item,
            quantity: Number(item.quantity || 0) - 1,
          };
        })
        .filter((item) => Number(item.quantity) > 0)
    );
  };

  // =====================================================
  // CLEAR CART
  // =====================================================

  const clearCart = () => {
    setCartItems([]);

    localStorage.removeItem("peperTasteCart");
  };

  // =====================================================
  // CART COUNT
  // =====================================================

  const cartCount = cartItems.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  );

  // =====================================================
  // CART SUBTOTAL
  // =====================================================

  const cartSubtotal = cartItems.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 0),
    0
  );

  // =====================================================
  // CART ALIASES
  // =====================================================

  const cart = cartItems;
  const cartTotal = cartSubtotal;

  // =====================================================
  // CONTEXT PROVIDER
  // =====================================================

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartSubtotal,

        cart,
        cartTotal,

        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export default CartContext;
