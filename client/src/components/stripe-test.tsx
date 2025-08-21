import { useState, useEffect } from "react";
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

function TestPaymentForm({ clientSecret }: { clientSecret: string }) {
  const stripe = useStripe();
  const elements = useElements();

  useEffect(() => {
    console.log('TestPaymentForm state:', {
      stripe: !!stripe,
      elements: !!elements,
      clientSecret: !!clientSecret
    });
  }, [stripe, elements, clientSecret]);

  return (
    <div className="p-4 border rounded">
      <h3 className="text-lg font-bold mb-4">Stripe Test Payment Form</h3>
      {stripe && elements ? (
        <div>
          <p className="text-green-600 mb-4">✅ Stripe and Elements loaded successfully</p>
          <div className="border p-4 rounded min-h-[200px] bg-white">
            <PaymentElement 
              options={{ layout: 'tabs' }}
              onReady={() => console.log('PaymentElement ready!')}
              onLoadError={(error) => console.error('PaymentElement error:', error)}
            />
          </div>
        </div>
      ) : (
        <div className="text-red-600">
          <p>❌ Stripe or Elements not loaded</p>
          <p>Stripe: {stripe ? 'loaded' : 'not loaded'}</p>
          <p>Elements: {elements ? 'loaded' : 'not loaded'}</p>
        </div>
      )}
    </div>
  );
}

export default function StripeTest() {
  const [clientSecret, setClientSecret] = useState('');

  useEffect(() => {
    // Create a test payment intent
    fetch('/api/create-payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: 1000 }) // $10.00
    })
    .then(res => res.json())
    .then(data => {
      console.log('Got client secret:', !!data.clientSecret);
      setClientSecret(data.clientSecret);
    })
    .catch(error => {
      console.error('Error creating payment intent:', error);
    });
  }, []);

  if (!clientSecret) {
    return <div className="p-4">Loading test payment form...</div>;
  }

  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <TestPaymentForm clientSecret={clientSecret} />
    </Elements>
  );
}