'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [auth, setAuth] = useState({ token: null, customer: null });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('aurevo_cart');
      const savedAuth = localStorage.getItem('aurevo_auth');
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedAuth) setAuth(JSON.parse(savedAuth));
    } catch {
      // ignore storage parse error
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('aurevo_cart', JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('aurevo_auth', JSON.stringify(auth));
  }, [auth, hydrated]);

  const addToCart = (item, quantity = 1, customization = '') => {
    setCart((prev) => {
      const key = `${item.id}__${customization}`;
      const idx = prev.findIndex((c) => `${c.id}__${c.customization || ''}` === key);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity };
        return updated;
      }
      return [
        ...prev,
        {
          id: item.id,
          slug: item.slug,
          name: item.name,
          category: item.category,
          originCountry: item.originCountry,
          priceInr: Number(item.priceInr),
          imageUrl: item.imageUrl,
          servingSize: item.servingSize,
          ingredients: item.ingredients,
          customization,
          quantity
        }
      ];
    });
  };

  const updateCartQuantity = (index, delta) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === index ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const clearCart = () => setCart([]);

  const loginSession = (authResponse) => {
    setAuth({ token: authResponse.token, customer: authResponse.customer });
  };

  const logoutSession = () => {
    setAuth({ token: null, customer: null });
    localStorage.removeItem('aurevo_auth');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.priceInr * item.quantity, 0);

  return (
    <ShopContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        auth,
        hydrated,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        loginSession,
        logoutSession
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside ShopProvider');
  return ctx;
}
