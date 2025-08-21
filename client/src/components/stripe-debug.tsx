import { useEffect, useState } from "react";
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

function DebugPaymentForm() {
  const stripe = useStripe();
  const elements = useElements();
  const [status, setStatus] = useState<string[]>([]);

  useEffect(() => {
    const newStatus = [];
    newStatus.push(`Stripe public key: ${import.meta.env.VITE_STRIPE_PUBLIC_KEY?.substring(0, 12)}...`);
    newStatus.push(`Stripe object: ${stripe ? '✅ Loaded' : '❌ Not loaded'}`);
    newStatus.push(`Elements object: ${elements ? '✅ Ready' : '❌ Not ready'}`);
    
    if (stripe) {
      newStatus.push(`Stripe instance: Available`);
    }
    
    setStatus(newStatus);
  }, [stripe, elements]);

  return (
    <div className="p-4 space-y-4">
      <div className="bg-gray-100 p-4 rounded">
        <h3 className="font-bold mb-2">Stripe Debug Info:</h3>
        {status.map((line, i) => (
          <div key={i} className="text-sm font-mono">{line}</div>
        ))}
      </div>
      
      <div className="border p-4 rounded">
        <h3 className="font-bold mb-2">PaymentElement Test:</h3>
        {stripe && elements ? (
          <div>
            <div className="mb-2 text-green-600">✅ Ready to render PaymentElement</div>
            <div className="border rounded p-4 min-h-[200px]">
              <PaymentElement 
                onReady={() => console.log('PaymentElement ready in debug')}
                onLoadError={(error) => console.error('PaymentElement debug error:', error)}
              />
            </div>
          </div>
        ) : (
          <div className="text-red-600">❌ Stripe or Elements not ready</div>
        )}
      </div>
    </div>
  );
}

export default function StripeDebugger() {
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Create test payment intent
    fetch('/api/create-payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        amount: 10,
        type: 'donation',
        description: 'Debug test'
      })
    })
    .then(res => res.json())
    .then(data => {
      console.log('Debug payment intent:', data);
      setClientSecret(data.clientSecret);
    })
    .catch(error => {
      console.error('Debug payment intent error:', error);
    })
    .finally(() => {
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="p-4">Loading debug info...</div>;
  }

  if (!clientSecret) {
    return <div className="p-4 text-red-600">Failed to create test payment intent</div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Stripe Integration Debug</h1>
      
      <div className="mb-4 p-4 bg-blue-50 rounded">
        <strong>Client Secret:</strong> {clientSecret.substring(0, 20)}...
      </div>
      
      <Elements stripe={stripePromise} options={{ clientSecret }}>
        <DebugPaymentForm />
      </Elements>
    </div>
  );
}