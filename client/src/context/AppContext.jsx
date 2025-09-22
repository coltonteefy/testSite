/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { initFirebaseClient, ensureAnonymousAuth, subscribeToInventory, firebaseFunctions } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

const CART_STORAGE_KEY = 'midwayCartV1';
const AUTO_FREESHIP_CODE = 'FREESHIP';
const BASE_SHIPPING_COST = 10;
const LOCAL_FREE_SHIP_STATES = ['ut', 'utah'];
const LOCAL_FREE_SHIP_CITIES = ['washington', 'washingtoncity', 'stgeorge'];
const VENMO_USERNAME = 'coltonteefy';
const VENMO_UNIVERSAL = 'https://account.venmo.com';
const VENMO_AUDIENCE = 'private';
const BITCOIN_ADDRESS = 'bc1q4mrxld8jl42yp2hnz83dl8sa7spkm9ndmxclgj';
const DEFAULT_ROUTE = 'shop';
const DEFAULT_COINBASE_ONRAMP_WIDGET_URL = 'https://www.coinbase.com/onramp/embedded-widget.js';

const AppContext = createContext(null);

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

const loadCartFromStorage = () => {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed;
  } catch (error) {
    console.warn('Failed to load cart from storage', error);
  }
  return {};
};

const persistCart = (cart) => {
  try {
    if (cart && Object.keys(cart).length > 0) {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } else {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    }
  } catch (error) {
    console.warn('Failed to persist cart', error);
  }
};

const readSession = (key) => {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(key);
  } catch (error) {
    console.warn('Failed to read session storage', error);
    return null;
  }
};

const writeSession = (key, value) => {
  if (typeof window === 'undefined') return;
  try {
    if (value === null || value === undefined) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch (error) {
    console.warn('Failed to write session storage', error);
  }
};

const getCartSid = () => {
  let sid = readSession('cartSid');
  if (!sid) {
    sid = `SID-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    writeSession('cartSid', sid);
  }
  return sid;
};

const sanitizeRoute = (route) => route || DEFAULT_ROUTE;

export function AppProvider({ children }) {
  const [isAdult, setIsAdult] = useState(() => readSession('isAdult') === 'true');
  const [hasAttemptedInit, setHasAttemptedInit] = useState(false);
  const [firebaseReady, setFirebaseReady] = useState(false);
  const [firebaseError, setFirebaseError] = useState(null);
  const [products, setProducts] = useState({});
  const [productError, setProductError] = useState(null);
  const [productLoading, setProductLoading] = useState(false);

  const [cart, setCart] = useState(() => loadCartFromStorage());
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [autoFreeShipApplied, setAutoFreeShipApplied] = useState(false);
  const [autoFreeShipDisabled, setAutoFreeShipDisabled] = useState(false);

  const [selectedPayment, setSelectedPayment] = useState('venmo');
  const [paymentConfirmations, setPaymentConfirmations] = useState({
    venmo: false,
    bitcoin: false,
    coinbase: false,
  });
  const [btcTxId, setBtcTxId] = useState('');

  const [contactInfo, setContactInfo] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [currentRoute, setCurrentRoute] = useState('home');

  const handleRouteChange = useCallback((route) => {
    if (!route) return;
    const normalized = sanitizeRoute(route);
    setCurrentRoute(normalized);
    // Update URL without page reload
    const path = normalized === 'home' ? '/' : `/${normalized}`;
    window.history.pushState({}, '', path);
  }, []);

  const [orderDrawerOpen, setOrderDrawerOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [confirmationOrderId, setConfirmationOrderId] = useState(null);
  const [submissionError, setSubmissionError] = useState('');
  const [newsletterState, setNewsletterState] = useState({ status: 'idle', message: '' });
  const [activeProductId, setActiveProductId] = useState(null);
  const [activeProduct, setActiveProduct] = useState(null);

  const [coinbaseState, setCoinbaseState] = useState({
    statusMessage: 'Coinbase Onramp not started.',
    statusError: false,
    loading: false,
    config: null,
    scriptLoaded: false,
    sessionId: null,
    succeeded: false,
  });

  const [venmoState, setVenmoState] = useState({
    qrUrl: '',
    venmoUrl: '',
    caption: '',
  });

  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  const firebaseRefs = useRef({ app: null, auth: null, db: null, functions: null });
  const inventoryUnsubscribeRef = useRef(null);
  const coinbaseScriptPromise = useRef(null);
  const functionsRef = useRef(null);
  const [fallbackMessage, setFallbackMessage] = useState('');

  // Derived state helpers

  const isLocalFreeShipping = useCallback(() => {
    const state = (contactInfo.state || '').trim().toLowerCase();
    if (!LOCAL_FREE_SHIP_STATES.includes(state)) return false;

    const city = (contactInfo.city || '').trim().toLowerCase();
    if (!city) return false;

    const normalizedCity = city.replace(/\s+/g, ' ').trim();
    const cityKey = normalizedCity.replace(/[^a-z]/g, '');
    return LOCAL_FREE_SHIP_CITIES.includes(cityKey);
  }, [contactInfo.city, contactInfo.state]);

  // somewhere near your other constants
const FREE_SHIP_SUBTOTAL = 200; // adjust if needed

// 1) unify shipping logic
const getShippingCost = useCallback((subtotal) => {
  const code = (appliedPromo?.code || "").trim().toUpperCase();
  const hasFreeShipPromo =
    appliedPromo &&
    (appliedPromo.type === "free_shipping" || code === AUTO_FREESHIP_CODE);

  if (hasFreeShipPromo) return 0;
  if (isLocalFreeShipping()) return 0;
  if (subtotal >= FREE_SHIP_SUBTOTAL) return 0;

  return BASE_SHIPPING_COST;
}, [appliedPromo, isLocalFreeShipping /* add AUTO_FREESHIP_CODE/BASE_SHIPPING_COST if not constants */]);

// 2) compute totals once, no duplicate 'shipping'
const computeTotals = useCallback(() => {
  const rawSubtotal = Object.values(cart)
    .reduce((sum, item) => sum + item.price * item.quantity, 0);

  let discount = 0;
  if (appliedPromo) {
    const value = Number(appliedPromo.value) || 0;
    if (appliedPromo.type === "percent") discount = round2(rawSubtotal * (value / 100));
    else if (appliedPromo.type === "fixed") discount = round2(Math.min(rawSubtotal, value));
  }

  const discountedSubtotal = round2(Math.max(0, rawSubtotal - discount));

  // If your free-ship threshold should use the discounted subtotal instead,
  // pass `discountedSubtotal` here.
  const shipping = getShippingCost(rawSubtotal);

  const total = round2(discountedSubtotal + shipping);

  return {
    rawSubtotal: round2(rawSubtotal),
    discount,
    discountedSubtotal,
    shipping,
    total,
  };
}, [appliedPromo, cart, getShippingCost]);

  const cartItemCount = useMemo(
    () => Object.values(cart).reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const totals = useMemo(() => computeTotals(), [computeTotals]);

  const isCartEmpty = Object.keys(cart).length === 0;

  const areFormFieldsValid = useMemo(() => {
    const emailValid = /.+@.+\..+/.test(contactInfo.email.trim());
    return (
      contactInfo.fullName.trim() !== '' &&
      emailValid &&
      contactInfo.phone.trim() !== '' &&
      contactInfo.address.trim() !== '' &&
      contactInfo.city.trim() !== '' &&
      contactInfo.state.trim() !== '' &&
      contactInfo.zip.trim() !== ''
    );
  }, [contactInfo]);

  const isBtcTxValid = useMemo(() => btcTxId.trim().length >= 8, [btcTxId]);

  const paymentButtonState = useMemo(() => {
    const isCartReady = !isCartEmpty;

    return {
      venmo: isCartReady && areFormFieldsValid && paymentConfirmations.venmo,
      bitcoin: isCartReady && areFormFieldsValid && paymentConfirmations.bitcoin && isBtcTxValid,
    };
  }, [areFormFieldsValid, isBtcTxValid, isCartEmpty, paymentConfirmations]);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentRoute(sanitizeRoute(window.location.hash.replace('#', '')));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    persistCart(cart);
  }, [cart]);

  const updateAutoFreeShippingPromo = useCallback((options = {}) => {
    const { skipTotals = false } = options;
    const eligible = isLocalFreeShipping();
    let changed = false;

    if (!eligible) {
      if (!autoFreeShipDisabled && autoFreeShipApplied && appliedPromo?.code === AUTO_FREESHIP_CODE) {
        setAppliedPromo(null);
        changed = true;
      }
      if (!autoFreeShipDisabled) setAutoFreeShipApplied(false);
      if (!autoFreeShipDisabled) setAutoFreeShipDisabled(false);
    } else if (!autoFreeShipDisabled && (!appliedPromo || autoFreeShipApplied || appliedPromo?.code === AUTO_FREESHIP_CODE)) {
      if (!autoFreeShipApplied) {
        const promo = { code: AUTO_FREESHIP_CODE, type: 'free_shipping', label: 'Free Local Shipping' };
        setAppliedPromo(promo);
        setAutoFreeShipApplied(true);
        changed = true;
      }
    } else if (autoFreeShipApplied && appliedPromo && appliedPromo.code !== AUTO_FREESHIP_CODE) {
      setAutoFreeShipApplied(false);
    }

    if (changed && !skipTotals) computeTotals();
    return changed;
  }, [appliedPromo, autoFreeShipApplied, autoFreeShipDisabled, computeTotals, isLocalFreeShipping]);

  useEffect(() => {
    updateAutoFreeShippingPromo({ skipTotals: true });
  }, [contactInfo.city, contactInfo.state, updateAutoFreeShippingPromo]);

  const addToCart = useCallback((productId, product) => {
    setCart((prev) => {
      const existing = prev[productId];
      const sourceProduct = product || products[productId];
      const availableInventory = sourceProduct?.currentInventory ?? Infinity;
      if (existing) {
        if (existing.quantity >= availableInventory) return prev;
        return {
          ...prev,
          [productId]: { ...existing, quantity: existing.quantity + 1 },
        };
      }
      if (availableInventory <= 0) return prev;
      const price = sourceProduct?.sellPricePerVial ?? sourceProduct?.price ?? 0;
      return {
        ...prev,
        [productId]: {
          id: productId,
          name: sourceProduct?.name || 'Item',
          price,
          quantity: 1,
        },
      };
    });
  }, [products]);

  const updateCartItem = useCallback((productId, action, product) => {
    setCart((prev) => {
      const existing = prev[productId];
      if (!existing) return prev;
      const updated = { ...prev };
      const sourceProduct = product || products[productId];
      const availableInventory = sourceProduct?.currentInventory ?? Infinity;

      if (action === 'increment') {
        if (existing.quantity < availableInventory) {
          updated[productId] = { ...existing, quantity: existing.quantity + 1 };
        }
      } else if (action === 'decrement') {
        if (existing.quantity > 1) updated[productId] = { ...existing, quantity: existing.quantity - 1 };
        else delete updated[productId];
      } else if (action === 'remove') {
        delete updated[productId];
      }

      return updated;
    });
  }, [products]);

  const clearCart = useCallback(() => {
    setCart({});
  }, []);

  const appliedPromoFeedback = useMemo(() => {
    if (!appliedPromo) return null;
    return appliedPromo.label || `${appliedPromo.code} applied`;
  }, [appliedPromo]);

  const getPendingOrderNote = useCallback(() => readSession('pendingOrderNote') || `${getCartSid()}`, []);

  const ensureDraftOrderId = useCallback(async () => {
    const current = readSession('draftOrderId');
    if (current) return current;
    if (!functionsRef.current?.reserveOrderId) return null;
    try {
      const response = await functionsRef.current.reserveOrderId({ sid: getCartSid() });
      const orderId = response?.data?.orderId || null;
      if (orderId) {
        writeSession('draftOrderId', orderId);
        writeSession('pendingOrderNote', `${orderId}`);
      }
      return orderId;
    } catch (error) {
      console.warn('Failed to reserve order id', error);
      return null;
    }
  }, []);

  const updateVenmoQr = useCallback(async () => {
    const { total } = computeTotals();
    const amount = Math.max(0, Number(total || 0)).toFixed(2);
    await ensureDraftOrderId();
    const note = getPendingOrderNote();

    const venmoUrl = `${VENMO_UNIVERSAL}/${encodeURIComponent(VENMO_USERNAME)}?txn=pay&amount=${encodeURIComponent(amount)}&note=${encodeURIComponent(note)}&audience=${encodeURIComponent(VENMO_AUDIENCE)}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(venmoUrl)}`;

    setVenmoState({
      qrUrl,
      venmoUrl,
      caption: `${note} — $${amount}`,
    });

    return venmoUrl;
  }, [computeTotals, ensureDraftOrderId, getPendingOrderNote]);

  const resetCoinbaseState = useCallback(() => {
    setCoinbaseState((prev) => ({
      ...prev,
      statusMessage: 'Coinbase Onramp not started.',
      statusError: false,
      loading: false,
      sessionId: null,
      succeeded: false,
    }));
    setPaymentConfirmations((prev) => ({ ...prev, coinbase: false }));
  }, []);

  const openProductDetail = useCallback((id, product) => {
    const productSlug = product.name.toLowerCase().replace(/\s+/g, '-');
    window.history.pushState({}, '', `/product/${productSlug}`);
    setActiveProductId(id);
    setActiveProduct(product); // Add this line to set the active product
    setCurrentRoute('product');
  }, []);

  const closeProductDetail = useCallback(() => {
    setActiveProductId(null);
    setActiveProduct(null);
    setCurrentRoute('shop');
  }, []);

  const loadCoinbaseScript = useCallback(async (url) => {
    if (coinbaseState.scriptLoaded && window.CoinbaseOnramp) return;
    if (coinbaseScriptPromise.current) {
      await coinbaseScriptPromise.current;
      return;
    }
    coinbaseScriptPromise.current = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url || DEFAULT_COINBASE_ONRAMP_WIDGET_URL;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Coinbase Onramp script.'));
      script.dataset.coinbaseOnramp = 'true';
      document.head.appendChild(script);
    })
      .then(() => {
        setCoinbaseState((prev) => ({ ...prev, scriptLoaded: true }));
      })
      .catch((error) => {
        console.error(error);
        setCoinbaseState((prev) => ({
          ...prev,
          statusMessage: 'Coinbase Onramp unavailable.',
          statusError: true,
        }));
        throw error;
      })
      .finally(() => {
        coinbaseScriptPromise.current = null;
      });

    await coinbaseScriptPromise.current;
  }, [coinbaseState.scriptLoaded]);

  const ensureCoinbaseReady = useCallback(async () => {
    if (coinbaseState.config) return true;
    if (!functionsRef.current?.getCoinbaseOnrampConfig) {
      setCoinbaseState((prev) => ({
        ...prev,
        statusMessage: 'Coinbase Onramp is unavailable right now.',
        statusError: true,
      }));
      return false;
    }

    setCoinbaseState((prev) => ({ ...prev, loading: true, statusError: false, statusMessage: 'Checking Coinbase Onramp availability…' }));

    try {
      const response = await functionsRef.current.getCoinbaseOnrampConfig();
      const config = response?.data || {};
      if (!config.enabled) throw new Error('Coinbase Onramp is not enabled.');
      await loadCoinbaseScript(config.widgetUrl);
      setCoinbaseState((prev) => ({
        ...prev,
        loading: false,
        statusMessage: 'Coinbase Onramp is ready. Click the button below to start.',
        config,
        statusError: false,
      }));
      return true;
    } catch (error) {
      console.error(error);
      setCoinbaseState((prev) => ({
        ...prev,
        loading: false,
        statusError: true,
        config: null,
        statusMessage: error?.message || 'Failed to initialize Coinbase Onramp.',
      }));
      return false;
    }
  }, [coinbaseState.config, loadCoinbaseScript]);

  const applyPromo = useCallback(async (rawCode, email) => {
    if (!functionsRef.current?.validatePromoCode) throw new Error('Promo validation unavailable.');
    const normalizedCode = (rawCode || '').trim();
    if (!normalizedCode) throw new Error('Invalid promo');
    const response = await functionsRef.current.validatePromoCode({
      code: normalizedCode,
      email: email?.trim() || undefined,
    });
    const promo = response?.data;
    if (!promo) throw new Error('Invalid promo');
    const promoCodeUpper = (promo.code || '').trim().toUpperCase();
    const normalizedPromo = promoCodeUpper === AUTO_FREESHIP_CODE
      ? {
        ...promo,
        code: promoCodeUpper,
        type: 'free_shipping',
        label: promo.label || 'Free Shipping Applied',
        value: 0,
      }
      : { ...promo, code: promoCodeUpper };
    setAppliedPromo(normalizedPromo);
    if (promoCodeUpper === AUTO_FREESHIP_CODE) {
      setAutoFreeShipApplied(false);
      setAutoFreeShipDisabled(true);
    } else {
      setAutoFreeShipApplied(false);
      setAutoFreeShipDisabled(false);
    }
    return normalizedPromo;
  }, []);

  const removePromo = useCallback(() => {
    const wasAuto = autoFreeShipApplied && appliedPromo?.code === AUTO_FREESHIP_CODE;
    setAppliedPromo(null);
    if (wasAuto) {
      setAutoFreeShipApplied(false);
      setAutoFreeShipDisabled(true);
    } else {
      setAutoFreeShipApplied(false);
      setAutoFreeShipDisabled(false);
    }
  }, [appliedPromo, autoFreeShipApplied]);

  const subscribeNewsletter = useCallback(
    async (email) => {
      setNewsletterState({ status: 'loading', message: '' });
      try {
        if (functionsRef.current?.subscribeEmail) {
          const response = await functionsRef.current.subscribeEmail({ email });
          const existed = !!response?.data?.existed;
          setNewsletterState({
            status: 'success',
            message: existed ? "You're already subscribed." : "Thanks! You're on the list.",
          });
        } else if (firebaseRefs.current?.db) {
          await addDoc(collection(firebaseRefs.current.db, 'emailList'), {
            email: email.toLowerCase(),
            createdAt: serverTimestamp(),
            source: 'site-footer',
          });
          setNewsletterState({ status: 'success', message: "Thanks! You're on the list." });
        } else {
          throw new Error('Subscription not available.');
        }
      } catch (error) {
        console.error(error);
        setNewsletterState({ status: 'error', message: 'Failed to subscribe. Please try again later.' });
      }
    },
    [],
  );

  const submitOrder = useCallback(async (payload) => {
    if (!functionsRef.current?.submitSecureOrder) throw new Error('Order submission unavailable');
    setIsSubmittingOrder(true);
    setSubmissionError('');
    try {
      const response = await functionsRef.current.submitSecureOrder(payload);
      const { orderId, subtotal, shippingCost, total } = response.data || {};
      if (orderId) {
        setConfirmationOrderId(orderId);
        setConfirmationModalOpen(true);
        setOrderDrawerOpen(false);
      }
      setVenmoState((prev) => ({ ...prev }));
      writeSession('pendingOrderNote', `${orderId}`);
      writeSession('draftOrderId', null);
      resetCoinbaseState();
      clearCart();
      setAppliedPromo(null);
      setAutoFreeShipApplied(false);
      setAutoFreeShipDisabled(false);
      persistCart({});
      return { orderId, subtotal, shippingCost, total };
    } catch (error) {
      console.error(error);
      setSubmissionError(error?.message || 'Failed to submit order.');
      throw error;
    } finally {
      setIsSubmittingOrder(false);
    }
  }, [clearCart, resetCoinbaseState]);

  const prepareAndSubmitOrder = useCallback(async () => {
    const totalsSnapshot = computeTotals();
    const items = Object.values(cart).map((item) => ({ id: item.id, quantity: item.quantity }));
    const shippingAddress = `${contactInfo.address.trim()}, ${contactInfo.city.trim()}, ${contactInfo.state.trim()} ${contactInfo.zip.trim()}`;
    const contactPayload = {
      fullName: contactInfo.fullName.trim(),
      email: contactInfo.email.trim(),
      phone: contactInfo.phone.trim(),
      shippingAddress,
    };
    const promoCode = appliedPromo?.code || null;
    const draftOrderId = readSession('draftOrderId');

    const paymentMeta = { type: selectedPayment };
    let transactionNumber = null;

    if (selectedPayment === 'bitcoin') {
      paymentMeta.address = BITCOIN_ADDRESS;
      paymentMeta.txid = btcTxId.trim();
      transactionNumber = paymentMeta.txid;
    } else if (selectedPayment === 'venmo') {
      paymentMeta.venmoUser = VENMO_USERNAME;
      paymentMeta.note = getPendingOrderNote();
    } else if (selectedPayment === 'coinbase') {
      paymentMeta.coinbase = {
        sessionId: coinbaseState.sessionId,
        environment: coinbaseState.config?.environment || null,
        appId: coinbaseState.config?.appId || null,
        amountUsd: totalsSnapshot.total,
        destinationWallets: coinbaseState.config?.destinationWallets,
        clientApiKey: coinbaseState.config?.clientApiKey,
        defaultFiatCurrency: coinbaseState.config?.defaultFiatCurrency || 'USD',
      };
      transactionNumber = coinbaseState.sessionId;
    }

    const payload = {
      items,
      contactInfo: contactPayload,
      promoCode,
      draftOrderId,
      paymentMethod: selectedPayment,
      paymentType: selectedPayment,
      paymentMeta,
    };

    if (transactionNumber) payload.transactionNumber = transactionNumber;

    return submitOrder(payload);
  }, [appliedPromo?.code, btcTxId, cart, coinbaseState.config, coinbaseState.sessionId, computeTotals, contactInfo, getPendingOrderNote, selectedPayment, submitOrder]);

  const loadFirebaseInventory = useCallback(() => {
    setProductLoading(true);
    setProductError(null);
    setFallbackMessage('');

    if (inventoryUnsubscribeRef.current) {
      inventoryUnsubscribeRef.current();
      inventoryUnsubscribeRef.current = null;
    }

    inventoryUnsubscribeRef.current = subscribeToInventory(
      (snapshot) => {
        if (!snapshot.empty) {
          const entries = {};
          snapshot.forEach((doc) => {
            entries[doc.id] = doc.data();
          });
          setProducts(entries);
          setFallbackMessage('');
        } else {
          setProducts({});
          setFallbackMessage('No products available.');
        }
        setProductLoading(false);
      },
      (error) => {
        console.error(error);
        setProductError(error);
        setFallbackMessage(`Could not load products. (Error: ${error.message})`);
        setProductLoading(false);
      },
    );
  }, []);

  // Firebase init after age confirmation
  useEffect(() => {
    if (!isAdult || firebaseReady || hasAttemptedInit) return;

    setHasAttemptedInit(true);
    setFirebaseError(null);

    try {
      const refs = initFirebaseClient();
      firebaseRefs.current = refs;
      functionsRef.current = firebaseFunctions();
      ensureAnonymousAuth(refs.auth)
        .then(() => {
          setFirebaseReady(true);
          loadFirebaseInventory();
        })
        .catch((error) => {
          console.error(error);
          setFirebaseError(error);
          setFirebaseReady(false);
        });
    } catch (error) {
      console.error(error);
      setFirebaseError(error);
      setFirebaseReady(false);
    }
  }, [firebaseReady, hasAttemptedInit, isAdult, loadFirebaseInventory]);

  useEffect(() => () => {
    if (inventoryUnsubscribeRef.current) inventoryUnsubscribeRef.current();
  }, []);

  // Venmo QR updates when totals change
  useEffect(() => {
    if (!isAdult) return;
    updateVenmoQr();
  }, [isAdult, computeTotals, updateVenmoQr]);

  const filteredProducts = useMemo(() => {
    if (!searchTerm) return products;
    const lowered = searchTerm.toLowerCase();
    return Object.fromEntries(
      Object.entries(products).filter(([, product]) => (product?.name || '').toLowerCase().includes(lowered)),
    );
  }, [products, searchTerm]);

  const currentProduct = useMemo(() => {
    if (!activeProductId) return null;
    return products?.[activeProductId] || null;
  }, [activeProductId, products]);

  const confirmAdult = useCallback(() => {
    setIsAdult(true);
    writeSession('isAdult', 'true');
  }, []);

  // Add this effect to handle initial routing
  useEffect(() => {
    const handleInitialRoute = () => {
      const path = window.location.pathname;
      
      if (path === '/shop') {
        setCurrentRoute('shop');
      } else if (path.startsWith('/product/')) {
        const productSlug = path.split('/').pop();
        // Find product by slug
        const productEntry = Object.entries(products).find(([_, product]) => 
          product.name.toLowerCase().replace(/\s+/g, '-') === productSlug
        );
        
        if (productEntry) {
          const [id, product] = productEntry;
          setActiveProductId(id);
          setActiveProduct(product);
          setCurrentRoute('product');
        } else {
          // Product not found, redirect to shop
          window.history.replaceState({}, '', '/shop');
          setCurrentRoute('shop');
        }
      }
    };

    // Only run when products are loaded
    if (Object.keys(products).length > 0) {
      handleInitialRoute();
    }
  }, [products]); // Add products as dependency

  // Update the context value
  const value = {
    // state
    isAdult,
    firebaseReady,
    firebaseError,
    products,
    productLoading,
    productError,
    fallbackMessage,
    filteredProducts,
    cart,
    cartItemCount,
    totals,
    appliedPromo,
    appliedPromoFeedback,
    autoFreeShipApplied,
    autoFreeShipDisabled,
    selectedPayment,
    paymentConfirmations,
    btcTxId,
    contactInfo,
    searchTerm,
    currentRoute,
    orderDrawerOpen,
    termsOpen,
    confirmationModalOpen,
    confirmationOrderId,
    submissionError,
    newsletterState,
    venmoState,
    coinbaseState,
    isSubmittingOrder,
    paymentButtonState,
    activeProductId,
    activeProduct,

    // derived checks
    isCartEmpty,
    areFormFieldsValid,
    isBtcTxValid,

    // actions
    confirmAdult,
    setOrderDrawerOpen,
    setTermsOpen,
    setConfirmationModalOpen,
    setSelectedPayment,
    setPaymentConfirmations,
    setBtcTxId,
    setContactInfo,
    setSearchTerm,
    setCurrentRoute: handleRouteChange,
    setRoute: handleRouteChange,
    ensureRoute: handleRouteChange,
    addToCart,
    updateCartItem,
    clearCart,
    applyPromo,
    removePromo,
    subscribeNewsletter,
    updateVenmoQr,
    ensureCoinbaseReady,
    setCoinbaseState,
    setVenmoState,
    resetCoinbaseState,
    prepareAndSubmitOrder,
    updateAutoFreeShippingPromo,
    setSubmissionError,
    setNewsletterState,
    openProductDetail,
    closeProductDetail,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
