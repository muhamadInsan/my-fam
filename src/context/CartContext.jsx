import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { validateVoucherAPI, createOrderAPI } from '../api/client';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  // Initialize cart with sample item
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = sessionStorage.getItem('myfam_cart');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (error) {
      console.warn('[Cart] Could not restore the current browser-session cart.', error);
    }
    return [];
  });

  const [shippingCost, setShippingCost] = useState(0); // 0 = Bebas Ongkir Jawa
  const [discountAmount, setDiscountAmount] = useState(0);
  const [promoCodeApplied, setPromoCodeApplied] = useState('');
  const [lastCreatedOrder, setLastCreatedOrder] = useState(null);

  useEffect(() => {
    try {
      localStorage.removeItem('myfam_cart');
      sessionStorage.setItem('myfam_cart', JSON.stringify(cartItems));
    } catch (error) {
      console.warn('[Cart] Could not save the current browser-session cart.', error);
    }
  }, [cartItems]);

  const showToast = (message, type = 'success') => {
    const notify = type === 'error' ? toast.error : type === 'info' ? toast.info : toast.success;
    notify(message);
  };

  const addToCart = (product, quantity = 1) => {
    setCartItems(prev => {
      const existingIndex = prev.findIndex(item => item.product.id === product.id);
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity
        };
        return next;
      } else {
        return [...prev, { product, quantity, unitPrice: product.price }];
      }
    });
    showToast(`"${product.shortTitle || product.title}" ditambahkan ke keranjang!`);
  };

  const updateQuantity = (productId, delta) => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item.product.id !== productId));
    showToast('Produk dihapus dari keranjang', 'info');
  };

  const subtotal = cartItems.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0);
  const totalItemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const grandTotal = Math.max(0, subtotal + shippingCost - discountAmount);

  const applyPromoCode = async (code) => {
    const cleanCode = code.trim().toUpperCase();
    try {
      const res = await validateVoucherAPI(cleanCode, subtotal);
      if (res.valid) {
        setDiscountAmount(res.amount);
        if (res.free_shipping) setShippingCost(0);
        setPromoCodeApplied(res.code);
        showToast(res.message || `Kode promo ${res.code} berhasil digunakan!`);
        return true;
      }
    } catch (err) {
      showToast(err.message || 'Kode promo tidak valid.', 'error');
      return false;
    }
  };

  const removePromoCode = () => {
    setDiscountAmount(0);
    setPromoCodeApplied('');
  };

  const submitOrder = async (customerData, token) => {
    const orderPayload = {
      ...customerData,
      promo_code: promoCodeApplied || null,
      items: cartItems.map(i => ({
        product_id: i.product.id,
        quantity: i.quantity
      }))
    };

    const orderResult = await createOrderAPI(orderPayload, token);
    setShippingCost(orderResult.shipping_cost);
    setDiscountAmount(orderResult.discount_amount);
    setLastCreatedOrder(orderResult);
    return orderResult;
  };

  const clearCart = () => {
    setCartItems([]);
    setDiscountAmount(0);
    setPromoCodeApplied('');
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      updateQuantity,
      removeFromCart,
      subtotal,
      totalItemsCount,
      shippingCost,
      setShippingCost,
      discountAmount,
      promoCodeApplied,
      applyPromoCode,
      removePromoCode,
      grandTotal,
      submitOrder,
      lastCreatedOrder,
      clearCart,
      showToast
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
