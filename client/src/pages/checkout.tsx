import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Shield } from "lucide-react";
import StripeCheckoutForm from "@/components/stripe-checkout-form";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
if (!stripePublicKey) {
  console.error('Missing VITE_STRIPE_PUBLIC_KEY environment variable');
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(stripePublicKey);



export default function Checkout() {
  const [, setLocation] = useLocation();
  const [clientSecret, setClientSecret] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  // Get payment details from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const finalAmount = parseFloat(urlParams.get('amount') || '0');
  const finalType = (urlParams.get('type') as 'ticket' | 'donation' | 'auction') || 'ticket';
  const finalDescription = urlParams.get('description') || 'Payment';

  useEffect(() => {
    const createPaymentIntent = async () => {
      try {
        let endpoint = '/api/create-payment-intent';
        let payload: any = { 
          amount: finalAmount,
          type: finalType,
          description: finalDescription
        };

        // Add specific data based on payment type
        if (finalType === 'ticket') {
          payload.items = [];
        }

        const response = await apiRequest("POST", endpoint, payload);
        const data = await response.json();
        
        if (data.clientSecret) {
          setClientSecret(data.clientSecret);
        } else {
          throw new Error('No client secret received');
        }
      } catch (error) {
        toast({
          title: "Payment Setup Failed",
          description: "Unable to initialize payment. Please try again.",
          variant: "destructive",
        });
        setLocation('/');
      } finally {
        setIsLoading(false);
      }
    };

    if (finalAmount > 0) {
      createPaymentIntent();
    } else {
      setIsLoading(false);
      toast({
        title: "Invalid Amount",
        description: "Please select items or enter a valid amount.",
        variant: "destructive",
      });
      setLocation('/');
    }
  }, [finalAmount, finalType, finalDescription, toast, setLocation]);

  const handleSuccess = () => {
    setLocation(`/confirmation?type=${finalType}&amount=${finalAmount}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Setting up secure payment...</p>
        </div>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Unable to initialize payment</p>
          <Button onClick={() => setLocation('/')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Return Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="outline"
            onClick={() => setLocation('/')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Complete Your {finalType === 'ticket' ? 'Ticket Purchase' : 
                          finalType === 'donation' ? 'Donation' : 'Auction Payment'}
          </h1>
          <p className="text-gray-600">Secure payment powered by Stripe</p>
        </div>

        {/* Order Summary */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">{finalDescription}</span>
              <span className="text-2xl font-bold text-pink-500">
                ${finalAmount.toFixed(2)}
              </span>
            </div>
            
            {finalType === 'donation' && (
              <div className="mt-4 p-4 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2 text-green-800">
                  <Shield className="w-4 h-4" />
                  <span className="text-sm font-medium">Tax Deductible Donation</span>
                </div>
                <p className="text-sm text-green-700 mt-1">
                  You will receive a tax receipt via email after your donation is processed.
                </p>
              </div>
            )}
          </CardContent>
        </Card>



        {/* Payment Form */}
        {clientSecret ? (
          <Elements 
            stripe={stripePromise} 
            options={{ 
              clientSecret,
              loader: 'auto',
              appearance: {
                theme: 'stripe',
                variables: {
                  colorPrimary: '#ec4899',
                  colorBackground: '#ffffff',
                  colorText: '#424770',
                  colorDanger: '#df1b41',
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                  spacingUnit: '4px',
                  borderRadius: '8px'
                }
              }
            }}
          >
            <StripeCheckoutForm
              clientSecret={clientSecret}
              paymentType={finalType}
              amount={finalAmount}
              description={finalDescription}
              onSuccess={handleSuccess}
            />
          </Elements>
        ) : (
          <div className="min-h-[400px] flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-600">Setting up secure payment...</p>
            </div>
          </div>
        )}

        {/* Security Note */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Shield className="w-4 h-4" />
            <span>Secure Payment</span>
          </div>
          <p>Your payment information is encrypted and processed securely by Stripe.</p>
        </div>
      </div>
    </div>
  );
}