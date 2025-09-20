import { useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useAppContext } from '@/context/AppContext';
import { cn } from '@/lib/utils';

const PAYMENT_METHODS = [
  { id: 'venmo', label: 'Venmo' },
  { id: 'bitcoin', label: 'Bitcoin' },
  { id: 'coinbase', label: 'Coinbase' },
];

const PaymentMethods = () => {
  const {
    selectedPayment,
    setSelectedPayment,
    paymentConfirmations,
    setPaymentConfirmations,
    btcTxId,
    setBtcTxId,
    isBtcTxValid,
    venmoState,
    ensureCoinbaseReady,
    coinbaseState,
    setCoinbaseState,
    totals,
  } = useAppContext();

  const handleSelect = useCallback(
    async (method) => {
      setSelectedPayment(method);
      if (method === 'coinbase') {
        await ensureCoinbaseReady();
      }
    },
    [ensureCoinbaseReady, setSelectedPayment],
  );

  const handleOpenVenmo = () => {
    if (!venmoState.venmoUrl) return;
    window.open(venmoState.venmoUrl, '_blank', 'noopener');
  };

  const handleCopyBtc = async () => {
    try {
      await navigator.clipboard.writeText('bc1q4mrxld8jl42yp2hnz83dl8sa7spkm9ndmxclgj');
    } catch (error) {
      console.error('Failed to copy BTC address', error);
    }
  };

  const handleOpenCoinbase = async () => {
    if (coinbaseState.loading) return;
    const ready = await ensureCoinbaseReady();
    if (!ready) return;

    setCoinbaseState((prev) => ({
      ...prev,
      loading: true,
      statusMessage: 'Opening Coinbase Onramp…',
      statusError: false,
    }));

    try {
      const widgetParameters = buildCoinbaseWidgetParameters(coinbaseState.config, totals.total);

      const baseConfig = {
        appId: coinbaseState.config?.appId,
        experience: coinbaseState.config?.experience || 'new_tab',
        widgetParameters,
        onSuccess: (event) => {
          const sessionId = event?.session?.id || event?.sessionId || null;
          setCoinbaseState((prev) => ({
            ...prev,
            sessionId,
            succeeded: Boolean(sessionId),
            statusMessage: 'Coinbase payment recorded. Click Submit Order to finish.',
            statusError: false,
            loading: false,
          }));
          setPaymentConfirmations((prev) => ({ ...prev, coinbase: Boolean(sessionId) }));
        },
        onExit: () => {
          setCoinbaseState((prev) => ({
            ...prev,
            loading: false,
            statusMessage: prev.sessionId
              ? prev.statusMessage
              : 'Coinbase Onramp closed before completion.',
            statusError: prev.sessionId ? prev.statusError : true,
          }));
        },
        onEvent: () => {},
      };

      if (coinbaseState.config?.clientApiKey) {
        baseConfig.clientApiKey = coinbaseState.config.clientApiKey;
      }

      if (window.CoinbaseOnramp?.open) {
        window.CoinbaseOnramp.open(baseConfig);
      } else if (window.CoinbaseOnramp?.init) {
        window.CoinbaseOnramp.init(baseConfig).open();
      } else {
        throw new Error('Coinbase Onramp SDK not available.');
      }

      setCoinbaseState((prev) => ({
        ...prev,
        loading: false,
        statusMessage: 'Coinbase Onramp opened in a new window. Complete checkout, then return here.',
        statusError: false,
      }));
    } catch (error) {
      console.error(error);
      setCoinbaseState((prev) => ({
        ...prev,
        loading: false,
        statusMessage: error?.message || 'Failed to open Coinbase Onramp.',
        statusError: true,
      }));
    }
  };

  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Payment Method</h3>
        <p className="text-sm text-gray-500">Complete payment first, then submit your order.</p>
      </div>
      <div className="flex w-full overflow-hidden rounded-lg border border-gray-300">
        {PAYMENT_METHODS.map((method) => {
          const isActive = selectedPayment === method.id;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => handleSelect(method.id)}
              className={cn(
                'flex-1 px-4 py-3 text-center text-sm font-semibold transition-colors focus:outline-none',
                isActive ? 'bg-primary-blue text-white' : 'bg-white text-gray-700',
              )}
            >
              {method.label}
            </button>
          );
        })}
      </div>

      {selectedPayment === 'venmo' && (
        <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-1 text-yellow-400">
                <i className="fa-solid fa-triangle-exclamation text-lg" />
              </div>
              <div>
                <h4 className="text-lg font-semibold text-gray-900">Important Notice</h4>
                <p className="text-sm text-gray-700">Please submit your order once you make payment via Venmo link.</p>
              </div>
            </div>
            <div className="flex flex-col items-center gap-2">
              {venmoState.qrUrl && (
                <img src={venmoState.qrUrl} alt="Venmo QR" width={160} height={160} className="rounded-lg border border-gray-200" />
              )}
              <p className="text-xs text-gray-500">{venmoState.caption}</p>
              <Button type="button" onClick={handleOpenVenmo} className="mt-2">
                Open Venmo
              </Button>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Checkbox
                id="confirm-venmo"
                checked={paymentConfirmations.venmo}
                onCheckedChange={(checked) => setPaymentConfirmations((prev) => ({ ...prev, venmo: Boolean(checked) }))}
              />
              <label htmlFor="confirm-venmo" className="text-sm text-gray-700">
                I have made the payment above
              </label>
            </div>
          </div>
        </div>
      )}

      {selectedPayment === 'bitcoin' && (
        <div className="space-y-4 rounded-2xl border border-gray-200 bg-gray-50 p-6">
          <div>
            <p className="text-sm text-gray-700">Send the exact total to this BTC address:</p>
            <div className="mt-2 flex items-center gap-2">
              <code className="flex-1 break-all rounded border border-gray-300 bg-white px-2 py-1 text-sm text-gray-700">
                bc1q4mrxld8jl42yp2hnz83dl8sa7spkm9ndmxclgj
              </code>
              <Button type="button" size="sm" variant="secondary" onClick={handleCopyBtc}>
                Copy
              </Button>
            </div>
          </div>
          <div>
            <label htmlFor="btc-tx" className="mb-1 block text-sm font-medium text-gray-600">
              Transaction ID (TXID)
            </label>
            <Input
              id="btc-tx"
              placeholder="Paste your TXID…"
              value={btcTxId}
              onChange={(event) => setBtcTxId(event.target.value)}
            />
            {!isBtcTxValid && btcTxId.trim().length > 0 && (
              <p className="mt-1 text-xs text-red-600">TXID should be at least 8 characters.</p>
            )}
            <p className="mt-2 text-xs text-gray-500">
              We’ll attach this TXID to your order so we can verify your payment.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="confirm-btc"
              checked={paymentConfirmations.bitcoin}
              onCheckedChange={(checked) => setPaymentConfirmations((prev) => ({ ...prev, bitcoin: Boolean(checked) }))}
            />
            <label htmlFor="confirm-btc" className="text-sm text-gray-700">
              I have made the payment above
            </label>
          </div>
        </div>
      )}

      {selectedPayment === 'coinbase' && (
        <div className="space-y-4 rounded-2xl border border-blue-200 bg-blue-50 p-6">
          <div className="flex items-start gap-3">
            <div className="mt-1 text-blue-500">
              <i className="fa-solid fa-circle-info" />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-blue-900">Coinbase Onramp</h4>
              <p className="text-sm text-blue-800">Open Coinbase Onramp in a new window and complete payment.</p>
            </div>
          </div>
          <Button type="button" onClick={handleOpenCoinbase} disabled={coinbaseState.loading}>
            {coinbaseState.loading ? 'Opening…' : 'Open Coinbase Onramp'}
          </Button>
          <p className={cn('text-sm', coinbaseState.statusError ? 'text-red-600' : 'text-blue-800')}>
            {coinbaseState.statusMessage}
          </p>
          <div className="flex items-center gap-2">
            <Checkbox
              id="confirm-coinbase"
              checked={paymentConfirmations.coinbase}
              onCheckedChange={(checked) => setPaymentConfirmations((prev) => ({ ...prev, coinbase: Boolean(checked) }))}
            />
            <label htmlFor="confirm-coinbase" className="text-sm text-gray-700">
              I have completed the Coinbase payment
            </label>
          </div>
        </div>
      )}
    </section>
  );
};

function buildCoinbaseWidgetParameters(config, amountUsd) {
  const params = config?.widgetParameters ? JSON.parse(JSON.stringify(config.widgetParameters)) : {};

  if (!params.destinationWallets) params.destinationWallets = config?.destinationWallets || [];
  if (!params.defaultFiatCurrency && config?.defaultFiatCurrency) params.defaultFiatCurrency = config.defaultFiatCurrency;
  if (!params.defaultAsset && config?.defaultAsset) params.defaultAsset = config.defaultAsset;
  if (!params.defaultNetwork && config?.defaultNetwork) params.defaultNetwork = config.defaultNetwork;
  if (amountUsd) {
    const amount = Number(amountUsd || 0).toFixed(2);
    params.defaultAmount = amount;
    if (Array.isArray(params.presetFiatAmounts)) {
      params.presetFiatAmounts = Array.from(new Set([...params.presetFiatAmounts, amount]));
    } else {
      params.presetFiatAmounts = [amount];
    }
  }
  return params;
}

export default PaymentMethods;
