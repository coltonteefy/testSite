    // Firebase v12 modular imports
    import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
    import { getAuth, onAuthStateChanged, signInAnonymously } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
    import { getFirestore, collection, onSnapshot, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
    import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-functions.js";

    // Firebase config
    const firebaseConfig = {
      apiKey: "AIzaSyCWgqGvXzXWBUWd_W-q7uEuARIBZj_JXyI",
      authDomain: "peptide-inventory.firebaseapp.com",
      projectId: "peptide-inventory",
      storageBucket: "peptide-inventory.firebasestorage.app",
      messagingSenderId: "547049240971",
      appId: "1:547049240971:web:83b2e836fee57bb41f578e",
      measurementId: "G-1W58JMJN37"
    };

    let app, db, auth, functions;
    let submitSecureOrder, validatePromoCode;
    let reserveOrderId; // NEW
    let subscribeEmailFn; // NEW
    let getCoinbaseOnrampConfigFn;
    const PRODUCTS_COLLECTION_PATH = 'inventory';
    const productPlaceholder = 'https://raw.githubusercontent.com/coltonteefy/Midway-Grays/refs/heads/main/assets/BLANK_VIAL.jpg';
    const DEFAULT_ROUTE = 'shop';
    let productData = {};

    async function initFirebaseAndListeners() {
      try {
        app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);
        functions = getFunctions(app, 'us-central1');
        submitSecureOrder = httpsCallable(functions, 'submitSecureOrder');
        validatePromoCode = httpsCallable(functions, 'validatePromoCodeV2');
        reserveOrderId = httpsCallable(functions, 'reserveOrderId'); // NEW
        subscribeEmailFn = httpsCallable(functions, 'subscribeEmail'); // NEW (server preferred)
        getCoinbaseOnrampConfigFn = httpsCallable(functions, 'getCoinbaseOnrampConfig');

        try { await signInAnonymously(auth); } catch (e) { /* noop */ }

        onAuthStateChanged(auth, (user) => {
          if (user) {
            // enable newsletter submit now that Firebase is initialized
            if (newsletterSubmitBtn) {
              newsletterSubmitBtn.disabled = false;
              newsletterSubmitBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            }
            const productsColRef = collection(db, PRODUCTS_COLLECTION_PATH);
            onSnapshot(productsColRef, (querySnapshot) => {
              const products = {};
              if (!querySnapshot.empty) {
                querySnapshot.forEach((doc) => { products[doc.id] = doc.data(); });
                productData = products;
                renderProducts(productData);
                renderCoaList(productData);
                ageGate.classList.add('hidden');
                pageContainer.classList.remove('hidden');
                if (totalCostButton) totalCostButton.classList.remove('hidden');
              } else {
                productGrid.innerHTML = '';
                renderCoaList({});
                fallbackMessage.classList.remove('hidden');
                ageGate.classList.add('hidden');
                pageContainer.classList.remove('hidden');
                if (totalCostButton) totalCostButton.classList.remove('hidden');
              }
            }, (error) => {
              fallbackMessage.innerHTML = `<div class="text-center p-8"><h3 class="text-2xl font-bold text-gray-800 mb-2">Connection Error!</h3><p class="text-gray-600">Could not load products. (Error: ${error.message})</p></div>`;
              fallbackMessage.classList.remove('hidden');
              ageGate.classList.add('hidden');
              pageContainer.classList.remove('hidden');
              renderCoaList({});
              if (totalCostButton) totalCostButton.classList.remove('hidden');
            });
          } else {
            fallbackMessage.innerHTML = `<div class="text-center p-8"><h3 class="2xl font-bold text-gray-800 mb-2">Authentication Failed!</h3><p class="text-gray-600">Could not authenticate user.</p></div>`;
            fallbackMessage.classList.remove('hidden');
            ageGate.classList.add('hidden');
            pageContainer.classList.remove('hidden');
            renderCoaList({});
            if (totalCostButton) totalCostButton.classList.remove('hidden');
          }
        });
      } catch (error) {
        fallbackMessage.innerHTML = `<div class="text-center p-8"><h3 class="text-2xl font-bold text-gray-800 mb-2">Initialization Error!</h3><p class="text-gray-600">Failed to initialize Firebase. (Error: ${error.message})</p></div>`;
        fallbackMessage.classList.remove('hidden');
        ageGate.classList.add('hidden');
        pageContainer.classList.remove('hidden');
        renderCoaList({});
        if (totalCostButton) totalCostButton.classList.remove('hidden');
      }
    }

    // ================== DOM Refs ==================
    const ageGate = document.getElementById('ageGate');
    const ageGateContent = document.getElementById('ageGateContent');
    const ageGateLoading = document.getElementById('ageGateLoading');
    const yesBtn = document.getElementById('yesBtn');
    const noBtn = document.getElementById('noBtn');
    const rejectionMessage = document.getElementById('rejectionMessage');
    const pageContainer = document.getElementById('pageContainer');
    const productGrid = document.getElementById('productGrid');
    const productSearchInput = document.getElementById('product-search');
    const routeSections = {
      shop: document.querySelector('[data-route-target="shop"]'),
      coa: document.querySelector('[data-route-target="coa"]'),
      faq: document.querySelector('[data-route-target="faq"]'),
    };
    const routeLinks = Array.from(document.querySelectorAll('[data-route-link]'));
    const coaList = document.getElementById('coaList');
    const mainNav = document.getElementById('main-nav');
    const totalCostButton = document.getElementById('total-cost-button');
    const floatingTotalCostElement = document.getElementById('floating-total-cost');
    const orderSummaryDrawer = document.getElementById('order-summary-modal');
    const cartBackdrop = document.getElementById('cart-backdrop');
    const orderSummaryList = document.getElementById('order-summary-list');
    const orderSubtotalElement = document.getElementById('order-subtotal');
    const orderShippingElement = document.getElementById('order-shipping');
    const orderTotalElement = document.getElementById('order-total');
    const orderForm = document.getElementById('order-form');
    const fullNameInput = document.getElementById('full-name-input');
    const emailInput = document.getElementById('email-input');
    const emailError = document.getElementById('email-error');
    const phoneInput = document.getElementById('phone-input');
    const shippingAddressInput = document.getElementById('shipping-address-input');
    const cityInput = document.getElementById('city-input');
    const stateInput = document.getElementById('state-input');
    const zipInput = document.getElementById('zip-input');
    const submitButtonVenmo = document.querySelector('#pay-venmo #submit-button');
    const submitButtonBtc = document.querySelector('#pay-bitcoin #submit-button');
    const submitButtonCoinbase = document.querySelector('#pay-coinbase #submit-button');
    const payCoinbase = document.getElementById('pay-coinbase');
    const openCoinbaseButton = document.getElementById('open-coinbase-onramp');
    const coinbaseStatus = document.getElementById('coinbase-status');
    const coinbaseErrors = document.getElementById('coinbase-errors');
    const confirmationMessage = document.getElementById('confirmation-message');
    const modalOrderId = document.getElementById('modal-order-id');
    const confirmationModal = document.getElementById('confirmation-modal');
    const fallbackMessage = document.getElementById('fallbackMessage');
    const confirmPaidVenmo = document.getElementById('confirm-paid-venmo');
    const confirmPaidBtc = document.getElementById('confirm-paid-btc');
    const confirmPaidCoinbase = document.getElementById('confirm-paid-coinbase');

    const getActiveSubmitButton = () => {
      if (selectedPayment === 'bitcoin') return submitButtonBtc;
      if (selectedPayment === 'coinbase') return submitButtonCoinbase;
      return submitButtonVenmo;
    };
    function getActiveButtonParts() {
      const btn = getActiveSubmitButton();
      const text = btn ? btn.querySelector('#button-text') : null;
      const loader = btn ? btn.querySelector('#button-loader') : null;
      return { btn, text, loader };
    }
    const shopAllPeptidesBtn = document.getElementById('shopAllPeptidesBtn');
    const learnMoreDial = document.getElementById('learnMoreDial');
    const peptidesSection = document.getElementById('peptidesSection');

    // Promo DOM
    const promoCodeInput = document.getElementById('promo-code-input');
    const applyPromoButton = document.getElementById('apply-promo-button');
    const promoFeedback = document.getElementById('promo-feedback');
    const appliedPromoPill = document.getElementById('applied-promo-pill');
    const appliedPromoText = document.getElementById('applied-promo-text');
    const removePromoButton = document.getElementById('remove-promo-button');

    // Venmo QR DOM
    const cartQr = document.getElementById('pay-venmo'); // section wrapper exists; children below
    const cartQrImg = document.getElementById('cart-qr-img');
    const cartQrLink = document.getElementById('cart-qr-link');
    const cartQrCaption = document.getElementById('cart-qr-caption');
    const openVenmoButton = document.getElementById('open-venmo-button');
    const openVenmoTextLink = document.getElementById('open-venmo-text-link');

    // Payment method DOM
    const paymentMethodsWrap = document.getElementById('payment-methods');
    const paymentMethodsSection = document.querySelector('.payment-methods-section');
    const paymentPanelsWrapper = document.getElementById('payment-panels');
    const payPayPal = document.getElementById('pay-paypal');
    const payVenmo = document.getElementById('pay-venmo');
    const payBitcoin = document.getElementById('pay-bitcoin');
    const btcAddressEl = document.getElementById('btc-address');
    const copyBtcBtn = document.getElementById('copy-btc');
    const btcTxIdInput = document.getElementById('btc-txid');
    // Newsletter DOM
    const newsletterEmailInput = document.getElementById('newsletter-email-input');
    const newsletterSubmitBtn = document.getElementById('newsletter-submit-btn');
    const newsletterFeedback = document.getElementById('newsletter-feedback');

    // Terms modal DOM
    const openTermsLink = document.getElementById('open-terms');
    const termsBackdrop = document.getElementById('terms-modal-backdrop');
    const termsModal = document.getElementById('terms-modal');
    const termsPanel = termsModal ? termsModal.querySelector('.terms-panel') : null;
    const termsCloseBtn = document.getElementById('terms-close');

    // ================== Cart & Payment State ==================
    let cart = {};
    const CART_STORAGE_KEY = 'midwayCartV1';

    function syncCartStorage() {
      try {
        if (Object.keys(cart).length > 0) localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
        else localStorage.removeItem(CART_STORAGE_KEY);
      } catch {}
    }

    function loadCartFromStorage() {
      try {
        const raw = localStorage.getItem(CART_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') cart = parsed;
      } catch {}
    }
    const baseShippingCost = 10.00;
    let appliedPromo = null;
    let autoFreeShipApplied = false;
    let autoFreeShipDisabled = false;
    const AUTO_FREESHIP_CODE = 'FREESHIP';

    function setPromoState(promo, { message = '', messageClass = '', showFeedback = false, autoApplied = false } = {}) {
      appliedPromo = promo;

      if (promo) {
        if (appliedPromoText) appliedPromoText.textContent = promo.label || `${promo.code} applied`;
        if (appliedPromoPill) appliedPromoPill.classList.remove('hidden');

        if (promoFeedback) {
          if (showFeedback && message) {
            promoFeedback.textContent = message;
            promoFeedback.className = messageClass || 'mt-2 text-sm text-green-700';
            promoFeedback.classList.remove('hidden');
          } else {
            promoFeedback.classList.add('hidden');
            promoFeedback.textContent = '';
          }
        }
      } else {
        if (appliedPromoPill) appliedPromoPill.classList.add('hidden');
        if (promoFeedback) {
          promoFeedback.classList.add('hidden');
          promoFeedback.textContent = '';
        }
      }

      autoFreeShipApplied = !!promo && autoApplied && promo.code === AUTO_FREESHIP_CODE;
    }

    function clearPromoState() {
      setPromoState(null);
    }

    function updateAutoFreeShippingPromo({ skipRender = false } = {}) {
      const eligible = isLocalFreeShipping();
      let changed = false;

      if (!eligible) {
        if (autoFreeShipApplied && appliedPromo?.code === AUTO_FREESHIP_CODE) {
          clearPromoState();
          changed = true;
        }
        autoFreeShipApplied = false;
        autoFreeShipDisabled = false;
      } else if (!autoFreeShipDisabled && (!appliedPromo || autoFreeShipApplied || appliedPromo.code === AUTO_FREESHIP_CODE)) {
        if (!autoFreeShipApplied) {
          const promo = { code: AUTO_FREESHIP_CODE, type: 'free_shipping', label: 'Free Local Shipping' };
          setPromoState(promo, {
            message: 'Local free shipping applied automatically.',
            messageClass: 'mt-2 text-sm text-green-700',
            showFeedback: true,
            autoApplied: true
          });
          changed = true;
        }
      } else if (autoFreeShipApplied && appliedPromo && appliedPromo.code !== AUTO_FREESHIP_CODE) {
        autoFreeShipApplied = false;
      }

      if (changed && !skipRender) {
        renderOrderSummary();
        updateTotalCost();
      }

      return changed;
    }
    const DEFAULT_COINBASE_ONRAMP_WIDGET_URL = 'https://www.coinbase.com/onramp/embedded-widget.js';
    let latestVenmoUrl = null;
    let coinbaseConfig = null;
    let coinbaseInitPromise = null;
    let coinbaseScriptLoaded = false;
    let coinbaseSessionId = null;
    let coinbaseSucceeded = false;
    let coinbaseLoading = false;

    // Payment selection
    let selectedPayment = 'venmo';
    const BITCOIN_ADDRESS = "bc1q4mrxld8jl42yp2hnz83dl8sa7spkm9ndmxclgj";
    if (btcAddressEl) btcAddressEl.textContent = BITCOIN_ADDRESS;

    function isLocalFreeShipping() {
      const state = (stateInput?.value || '').trim().toLowerCase();
      if (!(state === 'ut' || state === 'utah')) return false;

      const city = (cityInput?.value || '').trim().toLowerCase();
      if (!city) return false;

      const normalizedCity = city.replace(/\s+/g, ' ').trim();
      const cityKey = normalizedCity.replace(/[^a-z]/g, '');
      return cityKey === 'washington' || cityKey === 'washingtoncity' || cityKey === 'stgeorge';
    }

    function currentShippingCost() {
      if (appliedPromo && appliedPromo.type === 'free_shipping') return 0;
      if (isLocalFreeShipping()) return 0;
      return baseShippingCost;
    }

    const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

    function computeTotals() {
      const rawSubtotal = Object.values(cart).reduce((sum, item) => sum + (item.price * item.quantity), 0);
      let discount = 0;
      if (appliedPromo) {
        const val = Number(appliedPromo.value) || 0;
        if (appliedPromo.type === 'percent') discount = round2(rawSubtotal * (val / 100));
        else if (appliedPromo.type === 'fixed') discount = round2(Math.min(rawSubtotal, val));
      }
      const discountedSubtotal = round2(Math.max(0, rawSubtotal - discount));
      const shipping = currentShippingCost();
      const total = round2(discountedSubtotal + shipping);
      return { rawSubtotal: round2(rawSubtotal), discount, discountedSubtotal, shipping, total };
    }

    // ---- Venmo helpers ----
    const VENMO_USERNAME = "coltonteefy";
    const VENMO_UNIVERSAL = "https://account.venmo.com";
    const VENMO_AUDIENCE = "private";

    function getCartSid() {
      let sid = sessionStorage.getItem('cartSid');
      if (!sid) {
        sid = 'SID-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
        sessionStorage.setItem('cartSid', sid);
      }
      return sid;
    }

    async function ensureDraftOrderId() {
      if (!reserveOrderId) return null; // graceful if backend isn't ready
      let id = sessionStorage.getItem('draftOrderId');
      if (id) return id;
      try {
        const resp = await reserveOrderId({ sid: getCartSid() });
        id = resp?.data?.orderId || null;
        if (id) {
          sessionStorage.setItem('draftOrderId', id);
          sessionStorage.setItem('pendingOrderNote', `${id}`);
        }
        return id;
      } catch {
        return null;
      }
    }

    function getPendingOrderNote() {
      return sessionStorage.getItem('pendingOrderNote') || `${getCartSid()}`;
    }

    async function updateVenmoQr() {
      if (!cartQrImg || !cartQrLink || !cartQrCaption) return;

      await ensureDraftOrderId(); // try to get an early id for the note

      const { total } = computeTotals();
      const amount = Math.max(0, Number(total || 0)).toFixed(2);
      const note = getPendingOrderNote();

      const venmoUrl =
        `${VENMO_UNIVERSAL}/${encodeURIComponent(VENMO_USERNAME)}?txn=pay&amount=${encodeURIComponent(amount)}&note=${encodeURIComponent(note)}`;
        // `${VENMO_UNIVERSAL}/pay?recipients=${encodeURIComponent(VENMO_USERNAME)}&amount=${encodeURIComponent(amount)}&note=${encodeURIComponent(note)}&audience=${encodeURIComponent(VENMO_AUDIENCE)}`;


      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(venmoUrl)}`;

      cartQrImg.src = qrUrl;
      cartQrLink.href = venmoUrl;
      if (openVenmoButton) openVenmoButton.href = venmoUrl;
      if (openVenmoTextLink) {
        openVenmoTextLink.href = venmoUrl;
        openVenmoTextLink.textContent = venmoUrl;
      }
      latestVenmoUrl = venmoUrl;
      cartQrCaption.textContent = `${note} — $${amount}`;
      if (paymentPanelsWrapper) requestAnimationFrame(updatePaymentPanelHeight);
    }

    function setCoinbaseStatus(message, { isError = false } = {}) {
      if (!coinbaseStatus) return;
      coinbaseStatus.textContent = message;
      coinbaseStatus.classList.toggle('text-red-600', isError);
      coinbaseStatus.classList.toggle('text-gray-500', !isError);
    }

    function clearCoinbaseError() {
      if (!coinbaseErrors) return;
      coinbaseErrors.classList.add('hidden');
      coinbaseErrors.textContent = '';
    }

    function showCoinbaseError(message) {
      if (!coinbaseErrors) return;
      coinbaseErrors.textContent = message;
      coinbaseErrors.classList.remove('hidden');
    }

    function resetCoinbaseState() {
      coinbaseSessionId = null;
      coinbaseSucceeded = false;
      coinbaseLoading = false;
      if (confirmPaidCoinbase) confirmPaidCoinbase.checked = false;
      clearCoinbaseError();
      if (coinbaseStatus) setCoinbaseStatus('Coinbase Onramp not started.');
    }

    async function loadCoinbaseScript(url) {
      if (coinbaseScriptLoaded || window.CoinbaseOnramp) {
        coinbaseScriptLoaded = true;
        return;
      }
      const existing = document.querySelector('script[data-coinbase-onramp]');
      if (existing) {
        await new Promise((resolve, reject) => {
          existing.addEventListener('load', () => {
            coinbaseScriptLoaded = true;
            resolve();
          });
          existing.addEventListener('error', () => reject(new Error('Failed to load Coinbase Onramp script.')));
        });
        return;
      }
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = url || DEFAULT_COINBASE_ONRAMP_WIDGET_URL;
        script.async = true;
        script.defer = true;
        script.dataset.coinbaseOnramp = 'true';
        script.onload = () => {
          coinbaseScriptLoaded = true;
          resolve();
        };
        script.onerror = () => reject(new Error('Failed to load Coinbase Onramp script.'));
        document.head.appendChild(script);
      });
    }

    async function ensureCoinbaseReady() {
      if (coinbaseInitPromise) {
        try { await coinbaseInitPromise; } catch { return false; }
        return Boolean(coinbaseConfig);
      }

      if (!getCoinbaseOnrampConfigFn) {
        showCoinbaseError('Coinbase Onramp is unavailable right now.');
        return false;
      }

      coinbaseInitPromise = (async () => {
        try {
          setCoinbaseStatus('Checking Coinbase Onramp availability…');
          const resp = await getCoinbaseOnrampConfigFn();
          const cfg = resp?.data || {};
          if (!cfg.enabled) throw new Error('Coinbase Onramp is not enabled.');
          coinbaseConfig = cfg;
          await loadCoinbaseScript(cfg.widgetUrl);
          clearCoinbaseError();
          setCoinbaseStatus('Coinbase Onramp is ready. Click the button below to start.');
        } catch (err) {
          coinbaseConfig = null;
          showCoinbaseError(err?.message || 'Failed to initialize Coinbase Onramp.');
          setCoinbaseStatus('Coinbase Onramp unavailable.', { isError: true });
          throw err;
        }
      })();

      try {
        await coinbaseInitPromise;
        return Boolean(coinbaseConfig);
      } catch {
        return false;
      } finally {
        coinbaseInitPromise = null;
      }
    }

    function buildCoinbaseWidgetParameters(amountUsd, email) {
      const params = Array.isArray(coinbaseConfig?.widgetParameters) || (coinbaseConfig?.widgetParameters && typeof coinbaseConfig.widgetParameters === 'object')
        ? JSON.parse(JSON.stringify(coinbaseConfig.widgetParameters))
        : {};

      if (!params.destinationWallets) params.destinationWallets = coinbaseConfig?.destinationWallets || [];
      if (!params.defaultFiatCurrency && coinbaseConfig?.defaultFiatCurrency) params.defaultFiatCurrency = coinbaseConfig.defaultFiatCurrency;
      if (!params.defaultAsset && coinbaseConfig?.defaultAsset) params.defaultAsset = coinbaseConfig.defaultAsset;
      if (!params.defaultNetwork && coinbaseConfig?.defaultNetwork) params.defaultNetwork = coinbaseConfig.defaultNetwork;
      if (amountUsd) {
        const amount = Number(amountUsd).toFixed(2);
        params.defaultAmount = amount;
        params.presetFiatAmounts = Array.isArray(params.presetFiatAmounts)
          ? Array.from(new Set([...params.presetFiatAmounts, amount]))
          : [amount];
      }
      if (email) params.email = email;
      return params;
    }

    async function openCoinbaseOnramp() {
      if (coinbaseLoading) return;
      coinbaseLoading = true;
      clearCoinbaseError();

      try {
        const ready = await ensureCoinbaseReady();
        if (!ready) return;

        const { total } = computeTotals();
        const amount = Math.max(0, Number(total || 0));
        const email = (emailInput.value || '').trim();
        coinbaseSessionId = null;
        coinbaseSucceeded = false;
        if (confirmPaidCoinbase) confirmPaidCoinbase.checked = false;

        const widgetParameters = buildCoinbaseWidgetParameters(amount, email);

        const baseConfig = {
          appId: coinbaseConfig.appId,
          experience: coinbaseConfig.experience || 'new_tab',
          widgetParameters,
          onSuccess: (event) => {
            coinbaseSessionId = event?.session?.id || event?.sessionId || null;
            coinbaseSucceeded = Boolean(coinbaseSessionId);
            if (confirmPaidCoinbase) confirmPaidCoinbase.checked = coinbaseSucceeded;
            setCoinbaseStatus('Coinbase payment recorded. Click Submit Order to finish.');
            clearCoinbaseError();
            checkFormValidity();
          },
          onExit: (event) => {
            if (!coinbaseSessionId) {
              setCoinbaseStatus('Coinbase Onramp closed before completion.', { isError: true });
            }
          },
          onEvent: () => {},
        };
        if (coinbaseConfig.clientApiKey) baseConfig.clientApiKey = coinbaseConfig.clientApiKey;

        if (window.CoinbaseOnramp?.open) {
          window.CoinbaseOnramp.open(baseConfig);
        } else if (window.CoinbaseOnramp?.init) {
          const instance = window.CoinbaseOnramp.init(baseConfig);
          instance.open();
        } else {
          throw new Error('Coinbase Onramp SDK not available.');
        }

        setCoinbaseStatus('Coinbase Onramp opened in a new window. Complete checkout, then return here.');
      } catch (err) {
        showCoinbaseError(err?.message || 'Failed to open Coinbase Onramp.');
        setCoinbaseStatus('Coinbase Onramp failed to open.', { isError: true });
      } finally {
        coinbaseLoading = false;
      }
    }
    // ---- /Venmo helpers ----

    // Update floating bar
    function updateTotalCost() {
      const { total } = computeTotals();
      floatingTotalCostElement.textContent = `$${total.toFixed(2)}`;
      if (Object.keys(cart).length > 0) totalCostButton.classList.add('is-visible');
      else totalCostButton.classList.remove('is-visible');
    }

    // Render PayPal only when PayPal selected
    function renderPayPalButton(total) {
      const paypalContainer = document.getElementById('paypal-button-container');
      if (!paypalContainer) return;

      if (selectedPayment !== 'paypal') {
        paypalContainer.innerHTML = '';
        return;
      }

      paypalContainer.innerHTML = '';
      if (typeof paypal === 'undefined' || total <= 0) return;

      paypal.Buttons({
        style: { layout: 'vertical', color: 'blue', shape: 'rect', label: 'paypal' },
        createOrder: (data, actions) => actions.order.create({
          purchase_units: [{ amount: { value: total.toFixed(2) } }]
        }),
        onApprove: (data, actions) => actions.order.capture().then((details) => {
          alert('Payment completed by ' + details.payer.name.given_name);
          const itemsForCloudFunction = Object.values(cart).map(i => ({ id: i.id, quantity: i.quantity }));
          const contactInfo = {
            fullName: fullNameInput.value.trim(),
            email: emailInput.value.trim(),
            phone: phoneInput.value.trim(),
            shippingAddress: `${shippingAddressInput.value.trim()}, ${cityInput.value.trim()}, ${stateInput.value.trim()} ${zipInput.value.trim()}`,
          };
          const promoCode = appliedPromo?.code || null;
          const draftOrderId = sessionStorage.getItem('draftOrderId') || null;

          const paymentMethod = 'paypal';
          const paymentType = paymentMethod;
          const paymentMeta = { type: paymentType, paypalOrderId: data?.orderID || null };

          submitOrder({
            items: itemsForCloudFunction,
            contactInfo,
            promoCode,
            draftOrderId,
            paymentMethod,
            paymentMeta,
            paymentType,
          });
        }),
        onError: (err) => { alert('PayPal error: ' + err); }
      }).render(paypalContainer);
    }

    function withTemporaryPanelVisibility(panel, callback) {
      if (!panel) return 0;
      const wasHidden = panel.classList.contains('hidden');
      if (!wasHidden) return callback(panel);

      const previous = {
        position: panel.style.position,
        visibility: panel.style.visibility,
        display: panel.style.display,
        pointerEvents: panel.style.pointerEvents,
        top: panel.style.top,
        left: panel.style.left,
      };

      panel.classList.remove('hidden');
      panel.style.position = 'absolute';
      panel.style.visibility = 'hidden';
      panel.style.display = 'block';
      panel.style.pointerEvents = 'none';
      panel.style.top = '-99999px';
      panel.style.left = '-99999px';

      const result = callback(panel);

      panel.classList.add('hidden');
      panel.style.position = previous.position || '';
      panel.style.visibility = previous.visibility || '';
      panel.style.display = previous.display || '';
      panel.style.pointerEvents = previous.pointerEvents || '';
      panel.style.top = previous.top || '';
      panel.style.left = previous.left || '';

      return result;
    }

    function measurePanelHeight(panel) {
      if (!panel) return 0;
      return withTemporaryPanelVisibility(panel, (el) => el.offsetHeight);
    }

    function updatePaymentPanelHeight() {
      if (!paymentPanelsWrapper) return;
      const heights = [payVenmo, payBitcoin, payCoinbase].map(measurePanelHeight);
      const maxHeight = heights.reduce((max, height) => Math.max(max, height || 0), 0);
      if (maxHeight > 0) paymentPanelsWrapper.style.minHeight = `${Math.ceil(maxHeight)}px`;
      else paymentPanelsWrapper.style.minHeight = '';
    }

    // Toggle helper
    function setPaymentMethod(method) {
      selectedPayment = method;

      document.querySelectorAll('.pay-method-btn').forEach(btn => {
        const isActive = btn.dataset.method === method;
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        btn.classList.toggle('bg-primary-blue', isActive);
        btn.classList.toggle('text-white', isActive);
        btn.classList.toggle('bg-white', !isActive);
        btn.classList.toggle('text-gray-700', !isActive);
      });

      if (payVenmo) payVenmo.classList.toggle('hidden', method !== 'venmo');
      if (payPayPal) payPayPal.classList.toggle('hidden', method !== 'paypal');
      if (payBitcoin) payBitcoin.classList.toggle('hidden', method !== 'bitcoin');
      if (payCoinbase) payCoinbase.classList.toggle('hidden', method !== 'coinbase');

      if (paymentPanelsWrapper) requestAnimationFrame(updatePaymentPanelHeight);

      if (method === 'coinbase') {
        ensureCoinbaseReady().catch(() => {});
      } else {
        clearCoinbaseError();
        if (coinbaseStatus) setCoinbaseStatus('Coinbase Onramp not started.');
      }

      const { total } = computeTotals();
      renderPayPalButton(total); // re-render on switch
      checkFormValidity();       // BTC may require TXID
    }

    // Terms modal helpers
    function openTerms() {
      if (!termsBackdrop || !termsModal || !termsPanel) return;
      termsBackdrop.classList.add('is-open');
      termsModal.classList.add('is-open');
      termsPanel.classList.add('is-open');
      document.body.classList.add('overflow-hidden');
    }

    function closeTerms() {
      if (!termsBackdrop || !termsModal || !termsPanel) return;
      termsBackdrop.classList.remove('is-open');
      termsModal.classList.remove('is-open');
      termsPanel.classList.remove('is-open');
      document.body.classList.remove('overflow-hidden');
    }

    // Render order summary (with discount row)
    function renderOrderSummary() {
      const promoChanged = updateAutoFreeShippingPromo({ skipRender: true });
      orderSummaryList.innerHTML = '';
      if (Object.keys(cart).length === 0) {
        orderSummaryList.innerHTML = '<p class="text-center text-gray-500 italic">Your cart is empty.</p>';
        const { rawSubtotal, shipping, total } = computeTotals();
        orderSubtotalElement.textContent = `$${rawSubtotal.toFixed(2)}`;
        orderShippingElement.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
        orderTotalElement.textContent = `$${total.toFixed(2)}`;
        const maybeDiscountRow = document.getElementById('order-discount-row');
        if (maybeDiscountRow) maybeDiscountRow.style.display = 'none';
        renderPayPalButton(0);
        checkFormValidity();
        updateVenmoQr();
        if (promoChanged) updateTotalCost();
        return;
      }

      // Items
      Object.keys(cart).forEach(productId => {
        const item = cart[productId];
        const itemTotal = item.price * item.quantity;
        const itemElement = document.createElement('div');
        itemElement.className = 'flex flex-col text-gray-800 border-b border-gray-200 pb-2 last:border-b-0 last:pb-0';
        const itemTotalDisplay = `$${itemTotal.toFixed(2)}`;
        const itemPriceDisplay = `$${item.price.toFixed(2)}`;
        itemElement.innerHTML = `
          <div class="flex justify-between items-center w-full">
            <p class="font-semibold text-lg">${item.name}</p>
            <span class="font-bold shrink-0">${itemTotalDisplay}</span>
          </div>
          <div class="flex justify-between items-center w-full mt-2">
            <p class="text-sm text-gray-500">${itemPriceDisplay} per unit</p>
            <div class="flex items-center space-x-2">
              <button class="cart-btn p-1 rounded-full bg-gray-200 text-gray-800 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-blue-light transition-colors" data-action="decrement" data-product-id="${productId}">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"/></svg>
              </button>
              <span class="text-lg font-bold w-6 text-center">${item.quantity}</span>
              <button class="cart-btn p-1 rounded-full bg-gray-200 text-gray-800 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-blue-light transition-colors" data-action="increment" data-product-id="${productId}">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
              </button>
              <button class="cart-btn ml-4 text-gray-400 hover:text-red-500 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 rounded-full p-1" data-action="remove" data-product-id="${productId}">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
          </div>
        `;
        orderSummaryList.appendChild(itemElement);
      });

      // Totals
      const { rawSubtotal, discount, shipping, total } = computeTotals();
      orderSubtotalElement.textContent = `$${rawSubtotal.toFixed(2)}`;
      orderShippingElement.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
      orderTotalElement.textContent = `$${total.toFixed(2)}`;

      // Discount row
      let discountRow = document.getElementById('order-discount-row');
      if (!discountRow) {
        discountRow = document.createElement('div');
        discountRow.id = 'order-discount-row';
        discountRow.className = 'flex justify-between items-center text-lg text-primary mb-2';
        const totalsContainer = orderTotalElement.parentElement.parentElement;
        const afterThis = orderSubtotalElement.parentElement;
        totalsContainer.insertBefore(discountRow, afterThis.nextSibling);
      }
      if (discount > 0) {
        discountRow.innerHTML = `
          <span>Discount${appliedPromo?.label ? ` (${appliedPromo.label})` : ''}:</span>
          <span id="order-discount" class="text-green-700">-$${discount.toFixed(2)}</span>
        `;
        discountRow.style.display = '';
      } else {
        discountRow.style.display = 'none';
      }

      renderPayPalButton(total);
      checkFormValidity();
      updateVenmoQr();
      if (promoChanged) updateTotalCost();
    }

    function resetAppState() {
      cart = {};
      clearPromoState();
      autoFreeShipApplied = false;
      autoFreeShipDisabled = false;
      updateTotalCost();
      renderOrderSummary();
      orderForm.reset();
      confirmationModal.classList.add('hidden');
      emailError.classList.add('hidden');
      promoCodeInput.value = '';
      sessionStorage.removeItem('draftOrderId'); // next cart gets a fresh id
      // keep pendingOrderNote so user can still pay the prior order via QR if needed
      syncCartStorage();
      resetCoinbaseState();
    }

    // ================== Validation & Submit ==================
    function checkFormValidity() {
      const value = emailInput.value.trim();
      const isEmailValid = value === '' ? false : emailInput.checkValidity();

      if (value !== '' && !isEmailValid) emailError.classList.remove('hidden');
      else emailError.classList.add('hidden');

      const isFormFilledAndValid =
        fullNameInput.value.trim() !== '' &&
        isEmailValid &&
        phoneInput.value.trim() !== '' &&
        shippingAddressInput.value.trim() !== '' &&
        cityInput.value.trim() !== '' &&
        stateInput.value.trim() !== '' &&
        zipInput.value.trim() !== '';

      const isCartNotEmpty = Object.keys(cart).length > 0;

      // Checkbox confirmations
      const venmoPaid = !!(confirmPaidVenmo && confirmPaidVenmo.checked);
      const btcPaid = !!(confirmPaidBtc && confirmPaidBtc.checked);
      const coinbasePaid = !!(confirmPaidCoinbase && confirmPaidCoinbase.checked && coinbaseSessionId);

      // Individual allows per method
      const venmoAllow = isFormFilledAndValid && isCartNotEmpty && venmoPaid;
      const btcTxOk = (btcTxIdInput && btcTxIdInput.value.trim().length >= 8);
      const btcAllow = isFormFilledAndValid && isCartNotEmpty && btcTxOk && btcPaid;
      const coinbaseAllow = isFormFilledAndValid && isCartNotEmpty && coinbasePaid;

      // Toggle buttons per method
      const setBtnState = (btn, allow) => {
        if (!btn) return;
        if (allow) {
          btn.removeAttribute('disabled');
          btn.classList.remove('opacity-50', 'cursor-not-allowed');
        } else {
          btn.setAttribute('disabled', 'disabled');
          btn.classList.add('opacity-50', 'cursor-not-allowed');
        }
      };
      setBtnState(submitButtonVenmo, venmoAllow);
      setBtnState(submitButtonBtc, btcAllow);
      setBtnState(submitButtonCoinbase, coinbaseAllow);

      // Animate the entire payment section (wrapper) when basic form fields are valid
      if (paymentMethodsSection) {
        if (isFormFilledAndValid) {
          paymentMethodsSection.classList.add('is-open');
          paymentMethodsSection.setAttribute('aria-hidden', 'false');
        } else {
          paymentMethodsSection.classList.remove('is-open');
          paymentMethodsSection.setAttribute('aria-hidden', 'true');
        }
      }
    }

    async function submitOrder(orderData) {
      const { btn: activeBtn, text: activeText, loader: activeLoader } = getActiveButtonParts();
      if (activeText) activeText.classList.add('hidden');
      if (activeLoader) activeLoader.classList.remove('hidden');
      if (activeBtn) activeBtn.disabled = true;
      confirmationMessage.textContent = '';
      confirmationMessage.classList.add('hidden');

      try {
        const result = await submitSecureOrder(orderData);
        const { orderId, subtotal, shippingCost, total } = result.data;

        orderSubtotalElement.textContent = `$${Number(subtotal).toFixed(2)}`;
        orderShippingElement.textContent = Number(shippingCost) === 0 ? 'FREE' : `$${Number(shippingCost).toFixed(2)}`;
        orderTotalElement.textContent = `$${Number(total).toFixed(2)}`;

        // Keep QR pointing to the submitted order for now
        sessionStorage.setItem('pendingOrderNote', `${orderId}`);
        await updateVenmoQr();
        // Clear draft so the next cart reserves a fresh order ID
        sessionStorage.removeItem('draftOrderId');
        resetCoinbaseState();

        // Clear cart after successful order
        cart = {};
        syncCartStorage();
        updateTotalCost();
        renderOrderSummary();

        modalOrderId.textContent = orderId;
        confirmationModal.classList.remove('hidden');
        orderSummaryDrawer.classList.remove('is-open');
        cartBackdrop.classList.remove('is-open');
      } catch (error) {
        confirmationMessage.textContent = `Failed to submit order: ${error.message}.`;
        confirmationMessage.classList.remove('hidden');
      } finally {
        if (activeText) activeText.classList.remove('hidden');
        if (activeLoader) activeLoader.classList.add('hidden');
        if (activeBtn) activeBtn.disabled = false;
      }
    }

    // ================== Product rendering & search ==================
    const renderProducts = (productsToRender) => {
      productGrid.innerHTML = '';
      fallbackMessage.classList.add('hidden');
      if (Object.keys(productsToRender).length === 0) {
        productGrid.innerHTML = '<p class="text-center text-gray-500 italic">No products found matching your search.</p>';
        return;
      }
      Object.keys(productsToRender).forEach(key => {
        const product = productsToRender[key];
        const inventory = product.currentInventory;
        const isOutOfStock = (inventory || 0) <= 0;
        const productCard = document.createElement('div');
        productCard.className = `bg-white rounded-xl glowing-border overflow-hidden flex flex-col justify-end p-4 transition-transform duration-300 relative ${isOutOfStock ? 'opacity-70' : ''}`;
        const vialWeight = product.totalVialWeight ? `${product.totalVialWeight}mg` : 'N/A';
        const priceValue = (product.sellPricePerVial !== undefined) ? product.sellPricePerVial : product.price;
        const priceDisplay = (typeof priceValue === 'number') ? `$${priceValue.toFixed(2)}` : 'Price N/A';

        let buttonsHtml;
        if (isOutOfStock) {
          buttonsHtml = `<div class="w-full mt-4"><button class="w-full bg-gray-400 text-white font-bold py-2 rounded-lg cursor-not-allowed" disabled>Out of Stock</button></div>`;
        } else {
          buttonsHtml = `
            <div class="w-full mt-4">
              <button class="addToCartBtn w-full bg-primary-blue text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-blue-dark transition-colors flex items-center justify-center space-x-2" data-product-id="${key}"><i class="fa-solid fa-plus"></i><span>Add</span></button>
            </div>
          `;
        }

        let inventoryBadgeHtml = '';
        if (inventory > 0) {
          let badgeClasses = 'bg-green-500';
          let dotClasses = 'bg-green-500';
          let textClasses = 'text-green-500';
          if (inventory < 5) {
            badgeClasses = 'bg-yellow-500';
            dotClasses = 'bg-yellow-500';
            textClasses = 'text-yellow-500';
          }
          inventoryBadgeHtml = `
            <div class="flex items-center ${badgeClasses} bg-opacity-10 ${textClasses} py-1 px-2 rounded-full text-xs font-semibold ml-auto">
              <span class="w-2 h-2 ${dotClasses} rounded-full animate-pulse mr-2"></span>
              Inventory: ${inventory}
            </div>
          `;
        }

        const outOfStockBadge = isOutOfStock ? `
          <div class="absolute inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center pointer-events-none">
            <span class="text-white text-xl font-bold tracking-wider uppercase bg-red-600 px-4 py-2 rounded-lg shadow-lg rotate-12">Out of Stock</span>
          </div>` : '';

        productCard.innerHTML = `
          <div class="flex flex-col flex-grow items-start w-full">
            <div class="relative w-full overflow-hidden rounded-md">
              <img src="${product.image || ''}" onerror="this.onerror=null;this.src='${productPlaceholder}';" alt="Product Image" class="w-full h-auto object-contain">
              ${outOfStockBadge}
            </div>
            <div class="flex flex-col w-full mt-4">
              <div class="flex items-center justify-between space-x-2 mb-2">
                <div class="inline-block bg-primary-blue-light bg-opacity-10 text-primary-blue font-semibold w-fit rounded-full px-3 py-1 text-xs">${vialWeight}</div>
                ${inventoryBadgeHtml}
              </div>
              <h3 class="text-xl font-bold text-gray-800">${product.name || key}</h3>
              <p class="text-lg font-bold text-primary-blue-dark mb-2">${priceDisplay}</p>
            </div>
          </div>
          <div class="flex flex-col w-full mt-auto">
            ${buttonsHtml}
          </div>
        `;
        productGrid.appendChild(productCard);
      });
    };

    const renderCoaList = (productsToRender) => {
      if (!coaList) return;
      coaList.innerHTML = '';
      const entries = Object.values(productsToRender || {}).filter(product => product && product.coa);
      if (entries.length === 0) {
        coaList.innerHTML = '<p class="text-gray-500">COAs will appear here as soon as they are available.</p>';
        return;
      }

      entries.sort((a, b) => (a.name || '').localeCompare(b.name || ''));

      entries.forEach((product) => {
        const name = product.name || 'Unnamed Product';
        const metaBits = [];
        if (product.totalVialWeight) metaBits.push(`${product.totalVialWeight}mg`);
        if (product.manufacturer) metaBits.push(product.manufacturer);
        if (product.vendorName) metaBits.push(product.vendorName);
        const metaText = metaBits.length ? `<p class="text-sm text-gray-500">${metaBits.join(' • ')}</p>` : '';

        const item = document.createElement('div');
        item.className = 'flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200';
        item.innerHTML = `
          <div>
            <h3 class="text-lg font-semibold text-gray-800">${name}</h3>
            ${metaText}
          </div>
          <div class="flex items-center gap-3">
            <a href="${product.coa}" target="_blank" rel="noopener"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-primary-blue text-primary-blue hover:bg-primary-blue hover:text-white transition-colors">
              <i class="fa-solid fa-file-invoice"></i><span>View COA</span>
            </a>
          </div>
        `;
        coaList.appendChild(item);
      });
    };

    const setRoute = (route) => {
      const normalizedRoute = routeSections[route] ? route : DEFAULT_ROUTE;
      Object.entries(routeSections).forEach(([key, section]) => {
        if (!section) return;
        if (key === normalizedRoute) section.classList.remove('hidden');
        else section.classList.add('hidden');
      });

      routeLinks.forEach((link) => {
        const linkRoute = link.dataset.routeLink;
        const isActive = linkRoute === normalizedRoute;
        link.classList.toggle('text-primary-blue', isActive);
        link.classList.toggle('border-primary-blue', isActive);
        link.classList.toggle('text-gray-600', !isActive);
        link.classList.toggle('border-transparent', !isActive);
        link.setAttribute('aria-current', isActive ? 'page' : 'false');
      });

    };

    const syncRouteFromHash = () => {
      const rawRoute = window.location.hash.replace('#', '');
      if (!rawRoute) {
        setRoute(DEFAULT_ROUTE);
        return;
      }
      setRoute(rawRoute);
    };

    const ensureRoute = (route) => {
      const currentRoute = window.location.hash.replace('#', '') || DEFAULT_ROUTE;
      if (currentRoute === route) {
        setRoute(route);
        return;
      }
      window.location.hash = `#${route}`;
    };

    // ================== Event Listeners ==================
    function attachEventListeners() {
      // Age Gate
      yesBtn.addEventListener('click', () => {
        ageGateContent.classList.add('hidden');
        ageGateLoading.classList.remove('hidden');
        initFirebaseAndListeners();
        sessionStorage.setItem('isAdult', 'true');
      });
      noBtn.addEventListener('click', () => { rejectionMessage.classList.remove('hidden'); });
      if (sessionStorage.getItem('isAdult') === 'true') {
        ageGate.classList.add('hidden');
        pageContainer.classList.remove('hidden');
        initFirebaseAndListeners();
      }

      routeLinks.forEach((link) => {
        link.addEventListener('click', (event) => {
          event.preventDefault();
          const targetRoute = link.dataset.routeLink;
          if (!targetRoute) return;
          const currentRoute = window.location.hash.replace('#', '');
          if (currentRoute === targetRoute) {
            setRoute(targetRoute);
          } else {
            window.location.hash = `#${targetRoute}`;
          }
        });
      });
      window.addEventListener('hashchange', syncRouteFromHash);
      syncRouteFromHash();

      // Navigation
      window.addEventListener('scroll', () => {
        if (window.scrollY > 0) mainNav.classList.add('sticky-scrolled');
        else mainNav.classList.remove('sticky-scrolled');
      });

      // Search
      if (productSearchInput) {
        productSearchInput.addEventListener('focus', () => ensureRoute('shop'));
        productSearchInput.addEventListener('input', (event) => {
          ensureRoute('shop');
          const searchTerm = event.target.value.toLowerCase();
          if (!searchTerm) return renderProducts(productData);
          const filtered = Object.fromEntries(
            Object.entries(productData).filter(([_, p]) => (p.name || '').toLowerCase().includes(searchTerm))
          );
          renderProducts(filtered);
        });
      }

      // Add to Cart
      productGrid.addEventListener('click', (e) => {
        const target = e.target.closest('button');
        if (!target) return;
        if (target.classList.contains('addToCartBtn')) {
          const productId = target.dataset.productId;
          const product = productData[productId];
          if (product && (product.currentInventory || 0) > 0) {
            if (cart[productId]) {
              if (cart[productId].quantity < product.currentInventory) {
                cart[productId].quantity++;
                syncCartStorage();
              }
            } else {
              const price = (product.sellPricePerVial !== undefined) ? product.sellPricePerVial : (product.price || 0);
              cart[productId] = { id: productId, name: product.name || 'Item', price, quantity: 1 };
              syncCartStorage();
            }
            updateTotalCost();
            renderOrderSummary();
            totalCostButton.classList.add('is-visible');
          }
        }
      });

      // Cart Drawer
      totalCostButton.addEventListener('click', () => {
        renderOrderSummary();
        orderSummaryDrawer.classList.add('is-open');
        cartBackdrop.classList.remove('hidden');
        cartBackdrop.classList.add('is-open');
        updateVenmoQr(); // ensure fresh amount + note
      });
      const closeDrawer = () => {
        orderSummaryDrawer.classList.remove('is-open');
        cartBackdrop.classList.remove('is-open');
        cartBackdrop.classList.add('hidden');
      };
      document.getElementById('close-order-summary').addEventListener('click', closeDrawer);
      cartBackdrop.addEventListener('click', closeDrawer);

      // Cart Modify
      orderSummaryDrawer.addEventListener('click', (event) => {
        const target = event.target.closest('.cart-btn');
        if (!target) return;
        const productId = target.dataset.productId;
        if (!cart[productId]) return;
        const action = target.dataset.action;
        const product = productData[productId];
        if (action === 'increment') {
          if (product && cart[productId].quantity < product.currentInventory) {
            cart[productId].quantity++;
            syncCartStorage();
          }
        } else if (action === 'decrement') {
          if (cart[productId].quantity > 1) cart[productId].quantity--;
          else delete cart[productId];
          syncCartStorage();
        } else if (action === 'remove') {
          delete cart[productId];
          syncCartStorage();
        }
        renderOrderSummary();
        updateTotalCost();
        checkFormValidity();
      });

      // Promo: apply/remove
      applyPromoButton.addEventListener('click', async () => {
        const code = (promoCodeInput.value || '').trim();
        if (!code) return;

        const emailVal = (emailInput.value || '').trim();

        applyPromoButton.disabled = true;
        applyPromoButton.textContent = 'Applying...';
        promoFeedback.classList.add('hidden');
        promoFeedback.textContent = '';

        try {
          const resp = await validatePromoCode({ code, email: emailVal });
          const promo = resp.data; // { code, type, label, value? }
          setPromoState(promo, {
            message: 'Promo applied!',
            messageClass: 'mt-2 text-sm text-green-700',
            showFeedback: true,
            autoApplied: false
          });
          renderOrderSummary();
          updateTotalCost();
        } catch (err) {
          const wasAuto = autoFreeShipApplied && appliedPromo?.code === AUTO_FREESHIP_CODE;
          if (!wasAuto) clearPromoState();
          promoFeedback.textContent = err.message || 'Invalid or expired code.';
          promoFeedback.className = 'mt-2 text-sm text-red-600';
          if (!wasAuto) updateAutoFreeShippingPromo();
        } finally {
          promoFeedback.classList.remove('hidden');
          applyPromoButton.disabled = false;
          applyPromoButton.textContent = 'Apply';
        }
      });

      removePromoButton.addEventListener('click', () => {
        const wasAuto = autoFreeShipApplied && appliedPromo?.code === AUTO_FREESHIP_CODE;
        clearPromoState();
        if (wasAuto) {
          autoFreeShipApplied = false;
          autoFreeShipDisabled = true;
        } else {
          autoFreeShipApplied = false;
          updateAutoFreeShippingPromo({ skipRender: true });
        }
        renderOrderSummary();
        updateTotalCost();
      });

      // Payment method toggle
      if (paymentMethodsWrap) {
        paymentMethodsWrap.addEventListener('click', (e) => {
          const btn = e.target.closest('.pay-method-btn');
          if (!btn) return;
          setPaymentMethod(btn.dataset.method);
        });
      }

      if (cartQrImg) {
        cartQrImg.addEventListener('load', () => requestAnimationFrame(updatePaymentPanelHeight));
      }

      // Copy BTC address
      if (copyBtcBtn && btcAddressEl) {
        copyBtcBtn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(BITCOIN_ADDRESS);
            copyBtcBtn.textContent = 'Copied!';
            setTimeout(() => (copyBtcBtn.textContent = 'Copy'), 1200);
          } catch { }
        });
      }

      if (openCoinbaseButton) {
        openCoinbaseButton.addEventListener('click', (event) => {
          event.preventDefault();
          openCoinbaseOnramp();
        });
      }

      function openVenmoWindow() {
        if (!latestVenmoUrl) return;
        const win = window.open(latestVenmoUrl, '_blank');
        if (win) win.opener = null;
      }

      if (openVenmoButton) {
        openVenmoButton.addEventListener('click', (event) => {
          event.preventDefault();
          openVenmoWindow();
        });
      }

      if (openVenmoTextLink) {
        openVenmoTextLink.addEventListener('click', (event) => {
          event.preventDefault();
          openVenmoWindow();
        });
      }

      // Newsletter submit
      if (newsletterSubmitBtn && newsletterEmailInput) {
        newsletterSubmitBtn.addEventListener('click', async () => {
          const email = (newsletterEmailInput.value || '').trim();
          if (!email || !newsletterEmailInput.checkValidity()) {
            if (newsletterFeedback) {
              newsletterFeedback.textContent = 'Please enter a valid email.';
              newsletterFeedback.className = 'text-xs text-red-200';
            }
            return;
          }
          newsletterSubmitBtn.disabled = true;
          const prevLabel = newsletterSubmitBtn.textContent;
          newsletterSubmitBtn.textContent = 'Submitting...';
          try {
            // Prefer Cloud Function (server-side auth/rules); fall back to client Firestore addDoc
            if (subscribeEmailFn) {
              const resp = await subscribeEmailFn({ email });
              const existed = !!(resp && resp.data && resp.data.existed);
              if (newsletterFeedback) {
                newsletterFeedback.textContent = existed ? 'You\'re already subscribed.' : 'Thanks! You\'re on the list.';
                newsletterFeedback.className = 'text-xs ' + (existed ? 'text-green-200' : 'text-green-200');
              }
              // Early return since we already set feedback
              newsletterSubmitBtn.disabled = false;
              newsletterSubmitBtn.textContent = prevLabel;
              return;
            } else {
              await addDoc(collection(db, 'emailList'), {
                email: email.toLowerCase(),
                createdAt: serverTimestamp(),
                source: 'site-footer'
              });
            }
            if (newsletterFeedback) {
              newsletterFeedback.textContent = 'Thanks! You\'re on the list.';
              newsletterFeedback.className = 'text-xs text-green-200';
            }
          } catch (e) {
            if (newsletterFeedback) {
              newsletterFeedback.textContent = 'Failed to subscribe. Please try again later.';
              newsletterFeedback.className = 'text-xs text-red-200';
            }
          } finally {
            newsletterSubmitBtn.disabled = false;
            newsletterSubmitBtn.textContent = prevLabel;
          }
        });
      }

      // Revalidate on TXID input
      if (btcTxIdInput) {
        btcTxIdInput.addEventListener('input', checkFormValidity);
      }

      // Submit
      orderForm.addEventListener('submit', (event) => {
        event.preventDefault();
        checkFormValidity();
        const activeBtn = getActiveSubmitButton();
        if (!activeBtn || activeBtn.disabled || Object.keys(cart).length === 0) return;

        const totalsSnapshot = computeTotals();
        const amountUsd = Math.max(0, Number(totalsSnapshot.total || 0));
        const itemsForCloudFunction = Object.values(cart).map(i => ({ id: i.id, quantity: i.quantity }));
        const contactInfo = {
          fullName: fullNameInput.value.trim(),
          email: emailInput.value.trim(),
          phone: phoneInput.value.trim(),
          shippingAddress: `${shippingAddressInput.value.trim()}, ${cityInput.value.trim()}, ${stateInput.value.trim()} ${zipInput.value.trim()}`,
        };
        const promoCode = appliedPromo?.code || null;
        const draftOrderId = sessionStorage.getItem('draftOrderId') || null;

        const paymentMethod = selectedPayment;
        const paymentType = paymentMethod;
        const paymentMeta = { type: paymentType };
        let transactionNumber = null;

        if (paymentMethod === 'bitcoin') {
          const txid = (btcTxIdInput?.value || '').trim();
          paymentMeta.txid = txid;
          paymentMeta.address = BITCOIN_ADDRESS;
          transactionNumber = txid;
        } else if (paymentMethod === 'venmo') {
          paymentMeta.venmoUser = VENMO_USERNAME;
          paymentMeta.note = getPendingOrderNote();
        } else if (paymentMethod === 'coinbase') {
          if (!coinbaseSessionId) {
            showCoinbaseError('Please complete the Coinbase Onramp payment before submitting.');
            setCoinbaseStatus('Coinbase Onramp incomplete.', { isError: true });
            restoreButtonState();
            return;
          }

          paymentMeta.coinbase = {
            sessionId: coinbaseSessionId,
            environment: coinbaseConfig?.environment || null,
            appId: coinbaseConfig?.appId || null,
            amountUsd: amountUsd,
          };
          if (coinbaseConfig?.destinationWallets) {
            paymentMeta.coinbase.destinationWallets = coinbaseConfig.destinationWallets;
          }
          if (coinbaseConfig?.clientApiKey) {
            paymentMeta.coinbase.clientApiKey = coinbaseConfig.clientApiKey;
          }
          paymentMeta.coinbase.defaultFiatCurrency = coinbaseConfig?.defaultFiatCurrency || 'USD';
          transactionNumber = coinbaseSessionId;
        }

        const orderPayload = {
          items: itemsForCloudFunction,
          contactInfo,
          promoCode,
          draftOrderId,
          paymentMethod,
          paymentMeta,
          paymentType,
        };

        if (transactionNumber) orderPayload.transactionNumber = transactionNumber;

        submitOrder(orderPayload);
      });

      // Confirmation Modal
      document.getElementById('modal-close-button').addEventListener('click', () => resetAppState());

      // Form inputs
      [fullNameInput, emailInput, phoneInput, shippingAddressInput, cityInput, stateInput, zipInput].forEach(el => {
        el.addEventListener('input', checkFormValidity);
      });

      const refreshTotalsForAddress = () => {
        const promoChanged = updateAutoFreeShippingPromo({ skipRender: true });
        updateTotalCost();
        if (promoChanged || Object.keys(cart).length > 0) renderOrderSummary();
      };
      [cityInput, stateInput].forEach(el => {
        if (el) el.addEventListener('input', refreshTotalsForAddress);
      });

      // Payment confirmation checkboxes
      if (confirmPaidVenmo) confirmPaidVenmo.addEventListener('change', checkFormValidity);
      if (confirmPaidBtc) confirmPaidBtc.addEventListener('change', checkFormValidity);
      if (confirmPaidCoinbase) confirmPaidCoinbase.addEventListener('change', checkFormValidity);

      // Smooth scroll
      const scrollToProducts = () => peptidesSection && peptidesSection.scrollIntoView({ behavior: 'smooth' });
      if (shopAllPeptidesBtn && peptidesSection) {
        shopAllPeptidesBtn.addEventListener('click', scrollToProducts);
      }
      if (learnMoreDial && peptidesSection) {
        learnMoreDial.addEventListener('click', scrollToProducts);
      }

      // Terms modal events
      if (openTermsLink) openTermsLink.addEventListener('click', (e) => { e.preventDefault(); openTerms(); });
      if (termsBackdrop) termsBackdrop.addEventListener('click', closeTerms);
      if (termsCloseBtn) termsCloseBtn.addEventListener('click', closeTerms);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeTerms(); });

      // Default method
      setPaymentMethod('venmo');
      updateAutoFreeShippingPromo({ skipRender: true });
      updatePaymentPanelHeight();
    }

    let resizeRaf = null;
    window.addEventListener('resize', () => {
      if (!paymentPanelsWrapper) return;
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = null;
        updatePaymentPanelHeight();
      });
    });

    // Init
    window.addEventListener('load', () => {
      // Always start with a fresh draft/order context on each load/refresh
      sessionStorage.removeItem('draftOrderId');
      sessionStorage.removeItem('pendingOrderNote');
      sessionStorage.removeItem('cartSid');

      attachEventListeners();

      // Generate a fresh cart SID immediately
      getCartSid();

      // Load persisted cart, if any
      loadCartFromStorage();

      updateTotalCost();
      checkFormValidity();
      updateVenmoQr(); // initializes QR and reserves a new order ID
      resetCoinbaseState();
    });
    // FAQ content now static; no accordion logic required
