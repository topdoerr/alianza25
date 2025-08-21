import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDonationSchema, type InsertDonation } from "@shared/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { X, Heart } from "lucide-react";
import { z } from "zod";

interface DonationFormProps {
  isOpen: boolean;
  onClose: () => void;
}

const donationFormSchema = insertDonationSchema.extend({
  amount: z.number().min(1, "Amount must be at least $1"),
  donorType: z.enum(["individual", "corporate"]),
  isAnonymous: z.boolean().default(false),
});

type DonationFormData = z.infer<typeof donationFormSchema>;

const presetAmounts = [25, 50, 100, 250, 500, 1000];

export default function DonationForm({ isOpen, onClose }: DonationFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<DonationFormData>({
    resolver: zodResolver(donationFormSchema),
    defaultValues: {
      donorName: "",
      donorEmail: "",
      amount: 0,
      donorType: "individual",
      isAnonymous: false,
    },
  });

  const createDonation = useMutation({
    mutationFn: async (data: InsertDonation) => {
      const response = await apiRequest("POST", "/api/donations", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Thank You!",
        description: "Your donation has been successfully processed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/donations"] });
      form.reset();
      onClose();
    },
    onError: () => {
      toast({
        title: "Donation Failed",
        description: "There was an error processing your donation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: DonationFormData) => {
    createDonation.mutate(data);
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  const handlePresetAmount = (amount: number) => {
    form.setValue("amount", amount);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              Make a Donation
            </div>
            <Button variant="ghost" size="icon" onClick={handleClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Mission Statement */}
          <div className="bg-gradient-to-r from-pink-50 to-purple-50 p-6 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-2">Supporting Our Community</h4>
            <p className="text-gray-700 text-sm">
              Your donation directly supports scholarship programs, cultural preservation initiatives, 
              and community development projects that empower Hispanic youth and families.
            </p>
          </div>
          
          {/* Donation Form */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              {/* Donation Amount */}
              <div>
                <FormLabel className="text-base font-semibold">Donation Amount</FormLabel>
                <div className="grid grid-cols-3 gap-2 mt-3 mb-4">
                  {presetAmounts.map((amount) => (
                    <Button
                      key={amount}
                      type="button"
                      variant={form.watch("amount") === amount ? "default" : "outline"}
                      className={`font-medium ${
                        form.watch("amount") === amount 
                          ? "bg-gradient-to-r from-pink-500 to-purple-500 text-white" 
                          : "border-pink-200 text-gray-700 hover:bg-pink-50"
                      }`}
                      onClick={() => handlePresetAmount(amount)}
                    >
                      ${amount}
                    </Button>
                  ))}
                </div>
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom Amount</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                          <Input 
                            type="number" 
                            placeholder="Enter amount" 
                            className="pl-8"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Donor Information */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Donor Information</h4>
                
                <FormField
                  control={form.control}
                  name="donorType"
                  render={({ field }) => (
                    <FormItem className="mb-4">
                      <FormLabel>Donation Type</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value}
                          className="flex flex-row space-x-6"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="individual" id="individual" />
                            <FormLabel htmlFor="individual" className="cursor-pointer">Individual</FormLabel>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="corporate" id="corporate" />
                            <FormLabel htmlFor="corporate" className="cursor-pointer">Corporate</FormLabel>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="donorName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name / Organization *</FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="donorEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input 
                            type="email" 
                            placeholder="john@example.com" 
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="isAnonymous"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 mt-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel className="cursor-pointer">
                          Make this donation anonymous
                        </FormLabel>
                        <p className="text-sm text-gray-600">
                          Your name will not be displayed in donor recognition
                        </p>
                      </div>
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="flex gap-4 pt-6">
                <Button type="button" variant="outline" className="flex-1" onClick={handleClose}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white"
                  disabled={createDonation.isPending}
                >
                  {createDonation.isPending ? "Processing..." : "Complete Donation"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}