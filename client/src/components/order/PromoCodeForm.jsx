import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppContext } from '@/context/AppContext';

const PromoCodeForm = () => {
  const { appliedPromo, applyPromo, removePromo, contactInfo } = useAppContext();
  const [code, setCode] = useState('');

  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState('');
  const isApplied = Boolean(appliedPromo);

  const handleApply = async () => {
    const trimmed = code.trim();
    if (!trimmed) return;
    setStatus('loading');
    setMessage('Applying promo...');
    try {
      const promo = await applyPromo(trimmed, contactInfo.email.trim());
      setStatus('success');
      setMessage('Promo applied!');
      setCode(promo?.code || trimmed);
    } catch (error) {
      setStatus('error');
      setMessage(error?.message || 'Invalid or expired promo code.');
    }
  };

  const handleRemove = () => {
    removePromo();
    setStatus(null);
    setMessage('');
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">Promo Code</h3>
          <p className="text-sm text-gray-500">Apply a promo or automatically qualify for local free shipping.</p>
        </div>
        {isApplied && (
          <Button type="button" variant="ghost" size="sm" onClick={handleRemove}>
            Remove
          </Button>
        )}
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Input
          placeholder="Enter promo code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          disabled={status === 'loading'}
          className="sm:flex-1"
        />
        <Button type="button" onClick={handleApply} disabled={status === 'loading'}>
          {status === 'loading' ? 'Applying…' : 'Apply'}
        </Button>
      </div>
      {status && (
        <p className={`mt-2 text-sm ${status === 'error' ? 'text-red-600' : 'text-green-600'}`}>{message}</p>
      )}
      {isApplied && (
        <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary-blue/10 px-3 py-1 text-sm font-semibold text-primary-blue">
          <i className="fa-solid fa-badge-check" aria-hidden="true" />
          {appliedPromo.label || `${appliedPromo.code} applied`}
        </div>
      )}
    </div>
  );
};

export default PromoCodeForm;
