import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Heart, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface DonationPaymentProps {
  onClose: () => void;
}

export default function DonationPayment({ onClose }: DonationPaymentProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    amount: "",
    donorName: "",
    donorEmail: "",
    donorType: "individual" as "individual" | "corporate",
    isAnonymous: false,
  });

  const presetAmounts = [25, 50, 100, 250, 500, 1000];

  const handlePresetAmount = (amount: number) => {
    setFormData(prev => ({ ...prev, amount: amount.toString() }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const amount = parseFloat(formData.amount);
    if (!amount || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid donation amount.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.donorName.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter your name.",
        variant: "destructive",
      });
      return;
    }

    // Redirect to checkout with donation data
    const params = new URLSearchParams({
      type: 'donation',
      amount: amount.toString(),
      description: `Donation from ${formData.isAnonymous ? 'Anonymous Donor' : formData.donorName}`,
      donorName: formData.donorName,
      donorEmail: formData.donorEmail || '',
      donorType: formData.donorType,
      isAnonymous: formData.isAnonymous.toString()
    });

    setLocation(`/checkout?${params.toString()}`);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-pink-500" />
            Make a Donation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Preset Amount Buttons */}
            <div>
              <Label className="text-sm font-medium">Quick Select Amount</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {presetAmounts.map((amount) => (
                  <Button
                    key={amount}
                    type="button"
                    variant={formData.amount === amount.toString() ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePresetAmount(amount)}
                    className="text-sm"
                  >
                    ${amount}
                  </Button>
                ))}
              </div>
            </div>

            {/* Custom Amount */}
            <div>
              <Label htmlFor="amount">Custom Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                min="1"
                step="0.01"
                placeholder="Enter amount"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                className="text-lg font-semibold"
              />
            </div>

            {/* Donor Information */}
            <div>
              <Label htmlFor="donorName">Full Name *</Label>
              <Input
                id="donorName"
                type="text"
                placeholder="Enter your full name"
                value={formData.donorName}
                onChange={(e) => setFormData(prev => ({ ...prev, donorName: e.target.value }))}
                required
              />
            </div>

            <div>
              <Label htmlFor="donorEmail">Email Address</Label>
              <Input
                id="donorEmail"
                type="email"
                placeholder="Enter your email for receipt"
                value={formData.donorEmail}
                onChange={(e) => setFormData(prev => ({ ...prev, donorEmail: e.target.value }))}
              />
            </div>

            {/* Donor Type */}
            <div>
              <Label className="text-sm font-medium">Donation Type</Label>
              <RadioGroup 
                value={formData.donorType} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, donorType: value as "individual" | "corporate" }))}
                className="mt-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="individual" id="individual" />
                  <Label htmlFor="individual" className="text-sm">Individual</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="corporate" id="corporate" />
                  <Label htmlFor="corporate" className="text-sm">Corporate</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Anonymous Option */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="anonymous"
                checked={formData.isAnonymous}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isAnonymous: !!checked }))}
              />
              <Label htmlFor="anonymous" className="text-sm">
                Make this donation anonymous
              </Label>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-pink-500 to-pink-400"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Proceed to Payment
              </Button>
            </div>
          </form>

          {/* Tax Deductible Notice */}
          <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-sm text-green-800">
              <strong>Tax Deductible:</strong> Your donation to Alianza Center is tax-deductible. 
              You will receive a receipt via email for your records.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}