import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Download, Home, Mail, Receipt } from "lucide-react";

export default function Confirmation() {
  const [, setLocation] = useLocation();
  const [paymentDetails, setPaymentDetails] = useState<{
    type: 'ticket' | 'donation' | 'auction';
    amount: number;
    description?: string;
  } | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const type = urlParams.get('type') as 'ticket' | 'donation' | 'auction';
    const amount = parseFloat(urlParams.get('amount') || '0');
    const description = urlParams.get('description') || '';

    if (type && amount > 0) {
      setPaymentDetails({ type, amount, description });
    }
  }, []);

  const getSuccessMessage = () => {
    if (!paymentDetails) return "Payment Successful!";
    
    switch (paymentDetails.type) {
      case 'ticket':
        return "Your tickets have been purchased successfully!";
      case 'donation':
        return "Thank you for your generous donation!";
      case 'auction':
        return "Your auction payment has been processed!";
      default:
        return "Payment completed successfully!";
    }
  };

  const getNextSteps = () => {
    if (!paymentDetails) return [];
    
    switch (paymentDetails.type) {
      case 'ticket':
        return [
          "A confirmation email with your tickets has been sent to your email address",
          "Please bring a valid ID to the event for check-in",
          "Arrive 30 minutes early for smooth entry",
          "Contact us if you need to make any changes"
        ];
      case 'donation':
        return [
          "A tax-deductible receipt has been sent to your email",
          "Your donation will directly support our community programs",
          "Thank you for making a difference in our community",
          "Follow us on social media for updates on how your donation helps"
        ];
      case 'auction':
        return [
          "Your winning bid payment has been processed",
          "Arrangement for item pickup/delivery will be coordinated separately",
          "A receipt has been sent to your email address",
          "Thank you for supporting our cause through the auction"
        ];
      default:
        return [];
    }
  };

  if (!paymentDetails) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Invalid confirmation link</p>
          <Button onClick={() => setLocation('/')}>
            <Home className="w-4 h-4 mr-2" />
            Return Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {getSuccessMessage()}
          </h1>
          <p className="text-gray-600">
            Your payment of <span className="font-semibold text-pink-500">${paymentDetails.amount.toFixed(2)}</span> has been processed
          </p>
        </div>

        {/* Payment Summary */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              Payment Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Transaction Type:</span>
                <span className="font-medium capitalize">{paymentDetails.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount Paid:</span>
                <span className="font-medium text-pink-500">${paymentDetails.amount.toFixed(2)}</span>
              </div>
              {paymentDetails.description && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Description:</span>
                  <span className="font-medium">{paymentDetails.description}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Payment Status:</span>
                <span className="font-medium text-green-600">Completed</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Transaction Date:</span>
                <span className="font-medium">{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Next Steps */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>What's Next?</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {getNextSteps().map((step, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-pink-600 text-sm font-medium">{index + 1}</span>
                  </div>
                  <span className="text-gray-700">{step}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Need Help?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-3">
              If you have any questions about your {paymentDetails.type} or need assistance, please contact us:
            </p>
            <div className="space-y-2 text-sm">
              <p><strong>Email:</strong> info@alianza.org</p>
              <p><strong>Phone:</strong> (407) 999-8404</p>
              <p><strong>Office Hours:</strong> Monday - Friday, 9 AM - 5 PM EST</p>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button
            onClick={() => setLocation('/')}
            variant="outline"
            className="flex-1"
          >
            <Home className="w-4 h-4 mr-2" />
            Return Home
          </Button>
          
          {paymentDetails.type === 'donation' && (
            <Button
              onClick={() => setLocation('/about')}
              className="flex-1 bg-gradient-to-r from-pink-500 to-pink-400"
            >
              Learn More About Our Impact
            </Button>
          )}

          {paymentDetails.type === 'ticket' && (
            <Button
              onClick={() => setLocation('/silent-auction')}
              className="flex-1 bg-gradient-to-r from-pink-500 to-pink-400"
            >
              Browse Silent Auction
            </Button>
          )}
        </div>

        {/* Event Information */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p className="mb-2">
            <strong>4th Annual Hispanic Heritage Gala & Award</strong>
          </p>
          <p className="mb-1">October 10, 2025 | 6:00 PM</p>
          <p>Winter Park Events Center Grand Ballroom</p>
        </div>
      </div>
    </div>
  );
}