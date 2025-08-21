import { useState, useEffect } from "react";
import { PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { CreditCard, Lock } from "lucide-react";

interface StripeCheckoutFormProps {
  clientSecret: string;
  paymentType: 'ticket' | 'donation' | 'auction';
  amount: number;
  description: string;
  onSuccess: () => void;
}

export default function StripeCheckoutForm({ 
  clientSecret, 
  paymentType, 
  amount, 
  description, 
  onSuccess 
}: StripeCheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  // Component ready check (removed debug logging for production)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/confirmation?type=${paymentType}&amount=${amount}`,
        },
      });

      if (error) {
        console.error('Payment failed:', error);
        toast({
          title: "Payment Failed",
          description: error.message || "There was an error processing your payment.",
          variant: "destructive",
        });
      } else {
        // Payment succeeded
        onSuccess();
      }
    } catch (err) {
      console.error('Payment error:', err);
      toast({
        title: "Payment Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const isDisabled = !stripe || !elements || isProcessing;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          Payment Details
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* PaymentElement */}
          <div className="border rounded-lg p-4 bg-white min-h-[200px]">
            {stripe && elements && clientSecret ? (
              <PaymentElement />
            ) : (
              <div className="text-center py-8">
                <div className="animate-spin w-6 h-6 border-2 border-pink-500 border-t-transparent rounded-full mx-auto mb-3" />
                <p>Loading secure payment form...</p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <Button
              type="submit"
              disabled={isDisabled}
              className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-pink-500 to-pink-400 hover:from-pink-600 hover:to-pink-500 text-white"
            >
              {isProcessing ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                  Processing...
                </div>
              ) : (
                `Pay $${amount.toFixed(2)}`
              )}
            </Button>

            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <Lock className="w-4 h-4" />
              <span>Secure Payment</span>
            </div>
            <p className="text-xs text-gray-400 text-center">
              Your payment information is encrypted and processed securely by Stripe.
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}