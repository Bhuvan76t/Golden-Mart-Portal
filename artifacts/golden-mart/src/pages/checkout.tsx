import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useGetCart, usePlaceOrder } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ShoppingBag, Truck } from "lucide-react";

const schema = z.object({
  street: z.string().min(5, "Enter your street address"),
  city: z.string().min(2, "Enter your city"),
  state: z.string().min(2, "Enter your state"),
  pincode: z.string().length(6, "Enter a valid 6-digit pincode"),
  phone: z.string().length(10, "Enter a valid 10-digit phone number"),
  paymentMethod: z.enum(["UPI", "COD"]),
  upiId: z.string().optional(),
}).refine(data => data.paymentMethod !== "UPI" || (data.upiId && data.upiId.includes("@")), {
  message: "Enter a valid UPI ID (e.g. name@upi)",
  path: ["upiId"],
});

type FormData = z.infer<typeof schema>;

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: cart } = useGetCart();
  const placeOrder = usePlaceOrder();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { street: "", city: "", state: "", pincode: "", phone: "", paymentMethod: "COD", upiId: "" },
  });

  const paymentMethod = form.watch("paymentMethod");

  const onSubmit = (data: FormData) => {
    placeOrder.mutate({ data: {
      street: data.street, city: data.city, state: data.state,
      pincode: data.pincode, phone: data.phone,
      paymentMethod: data.paymentMethod,
      upiId: data.upiId,
    }}, {
      onSuccess: (order) => {
        toast({ title: "Order placed successfully!" });
        setLocation(`/orders/${order.id}`);
      },
      onError: (err: any) => toast({ title: "Order failed", description: err?.data?.error || "Please try again", variant: "destructive" }),
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Delivery Address */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Truck className="h-5 w-5" /> Delivery Address</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField control={form.control} name="street" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Street Address</FormLabel>
                      <FormControl><Input data-testid="input-street" placeholder="House no., Street name, Area" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="city" render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl><Input data-testid="input-city" placeholder="City" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="state" render={({ field }) => (
                      <FormItem>
                        <FormLabel>State</FormLabel>
                        <FormControl><Input data-testid="input-state" placeholder="State" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="pincode" render={({ field }) => (
                      <FormItem>
                        <FormLabel>PIN Code</FormLabel>
                        <FormControl><Input data-testid="input-pincode" placeholder="6-digit PIN" maxLength={6} {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="phone" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl><Input data-testid="input-phone" placeholder="10-digit number" maxLength={10} {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </CardContent>
              </Card>

              {/* Payment */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><ShoppingBag className="h-5 w-5" /> Payment Method</CardTitle>
                </CardHeader>
                <CardContent>
                  <FormField control={form.control} name="paymentMethod" render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="space-y-3">
                          <div className="flex items-center gap-3 border rounded-lg p-4">
                            <RadioGroupItem value="COD" id="cod" data-testid="radio-cod" />
                            <label htmlFor="cod" className="cursor-pointer flex-1">
                              <p className="font-medium">Cash on Delivery</p>
                              <p className="text-sm text-muted-foreground">Pay when your order arrives</p>
                            </label>
                          </div>
                          <div className="flex items-center gap-3 border rounded-lg p-4">
                            <RadioGroupItem value="UPI" id="upi" data-testid="radio-upi" />
                            <label htmlFor="upi" className="cursor-pointer flex-1">
                              <p className="font-medium">UPI Payment (Demo)</p>
                              <p className="text-sm text-muted-foreground">Pay via UPI ID</p>
                            </label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  {paymentMethod === "UPI" && (
                    <FormField control={form.control} name="upiId" render={({ field }) => (
                      <FormItem className="mt-4">
                        <FormLabel>UPI ID</FormLabel>
                        <FormControl><Input data-testid="input-upi-id" placeholder="yourname@upi" {...field} /></FormControl>
                        <FormMessage />
                        <p className="text-xs text-muted-foreground mt-1">Demo mode — no actual payment processed</p>
                      </FormItem>
                    )} />
                  )}
                </CardContent>
              </Card>

              <Button data-testid="button-place-order" type="submit" size="lg" className="w-full" disabled={placeOrder.isPending}>
                {placeOrder.isPending ? "Placing Order..." : `Place Order — ₹${cart?.total.toLocaleString("en-IN") ?? "0"}`}
              </Button>
            </form>
          </Form>
        </div>

        {/* Order Summary */}
        <div>
          <Card>
            <CardHeader><CardTitle>Order Summary</CardTitle></CardHeader>
            <CardContent>
              {cart?.items.map(item => (
                <div key={item.productId} className="flex justify-between text-sm py-1">
                  <span className="text-muted-foreground line-clamp-1 flex-1 mr-2">{item.productName} × {item.quantity}</span>
                  <span className="font-medium">₹{(item.price * item.quantity).toLocaleString("en-IN")}</span>
                </div>
              ))}
              <Separator className="my-3" />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span className="text-primary" data-testid="text-order-total">₹{cart?.total.toLocaleString("en-IN") ?? "0"}</span>
              </div>
              <p className="text-xs text-green-600 mt-2 font-medium">Free Delivery</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
