import { Link } from "wouter";
import { useGetCart, useUpdateCartItem, useRemoveFromCart, useSaveForLater, getGetCartQueryKey, getGetWishlistQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { ShoppingCart, Trash2, Bookmark, Package, ArrowRight } from "lucide-react";

export default function Cart() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: cart, isLoading } = useGetCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveFromCart();
  const saveForLater = useSaveForLater();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });

  const handleUpdate = (productId: number, quantity: number) => {
    updateItem.mutate({ productId, data: { quantity } }, { onSuccess: invalidate, onError: () => toast({ title: "Failed", variant: "destructive" }) });
  };

  const handleRemove = (productId: number) => {
    removeItem.mutate({ productId }, {
      onSuccess: invalidate,
      onError: () => toast({ title: "Failed", variant: "destructive" }),
    });
  };

  const handleSaveForLater = (productId: number) => {
    saveForLater.mutate({ productId }, {
      onSuccess: () => {
        invalidate();
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
        toast({ title: "Saved to wishlist" });
      },
      onError: () => toast({ title: "Failed", variant: "destructive" }),
    });
  };

  if (isLoading) return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Your Cart</h1>
      <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
    </div>
  );

  if (!cart?.items?.length) return (
    <div className="container mx-auto px-4 py-16 max-w-4xl text-center">
      <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
      <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
      <p className="text-muted-foreground mb-6">Add items to your cart to checkout</p>
      <Button asChild><Link href="/products">Browse Products</Link></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Your Cart ({cart.itemCount} items)</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map(item => (
            <div key={item.productId} className="flex gap-4 p-4 border rounded-xl" data-testid={`cart-item-${item.productId}`}>
              <div className="w-20 h-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><Package className="h-8 w-8 text-muted-foreground" /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <Link href={`/products/${item.productId}`}>
                  <h3 className="font-semibold hover:text-primary transition-colors line-clamp-1">{item.productName}</h3>
                </Link>
                <p className="text-primary font-bold mt-1">₹{item.price.toLocaleString("en-IN")}</p>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center gap-1 border rounded-lg">
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-xs" onClick={() => handleUpdate(item.productId, item.quantity - 1)} disabled={item.quantity <= 1}>-</Button>
                    <span className="w-8 text-center text-sm" data-testid={`qty-${item.productId}`}>{item.quantity}</span>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-xs" onClick={() => handleUpdate(item.productId, item.quantity + 1)} disabled={item.quantity >= (item.stock ?? 999)}>+</Button>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground" onClick={() => handleSaveForLater(item.productId)}>
                    <Bookmark className="h-3 w-3 mr-1" /> Save
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleRemove(item.productId)} data-testid={`button-remove-${item.productId}`}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="border rounded-xl p-6 sticky top-24">
            <h2 className="font-bold text-lg mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal ({cart.itemCount} items)</span>
                <span>₹{cart.total.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span className="text-green-600 font-medium">FREE</span>
              </div>
            </div>
            <Separator className="my-4" />
            <div className="flex justify-between font-bold text-lg mb-4">
              <span>Total</span>
              <span className="text-primary" data-testid="text-total">₹{cart.total.toLocaleString("en-IN")}</span>
            </div>
            <Button asChild className="w-full" size="lg">
              <Link href="/checkout">
                Proceed to Checkout <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
