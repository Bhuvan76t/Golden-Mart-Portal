import { Link } from "wouter";
import { useGetWishlist, useRemoveFromWishlist, useMoveToCart, getGetWishlistQueryKey, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Heart, ShoppingCart, Trash2, Package, Star } from "lucide-react";

export default function Wishlist() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: wishlist, isLoading } = useGetWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const moveToCart = useMoveToCart();

  const handleRemove = (productId: number) => {
    removeFromWishlist.mutate({ productId }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() }),
      onError: () => toast({ title: "Failed", variant: "destructive" }),
    });
  };

  const handleMoveToCart = (productId: number) => {
    moveToCart.mutate({ productId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Moved to cart" });
      },
      onError: () => toast({ title: "Failed", variant: "destructive" }),
    });
  };

  if (isLoading) return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Wishlist</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
      </div>
    </div>
  );

  if (!wishlist?.items?.length) return (
    <div className="container mx-auto px-4 py-16 text-center">
      <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
      <h2 className="text-2xl font-bold mb-2">Your wishlist is empty</h2>
      <p className="text-muted-foreground mb-6">Save items you love to your wishlist</p>
      <Button asChild><Link href="/products">Browse Products</Link></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Wishlist ({wishlist.items.length} items)</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {wishlist.items.map(item => (
          <div key={item.productId} className="border rounded-xl overflow-hidden hover:shadow-md transition-shadow" data-testid={`wishlist-item-${item.productId}`}>
            <Link href={`/products/${item.productId}`}>
              <div className="aspect-square bg-muted overflow-hidden">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><Package className="h-12 w-12 text-muted-foreground" /></div>
                )}
              </div>
            </Link>
            <div className="p-3">
              <Link href={`/products/${item.productId}`}>
                <h3 className="font-semibold text-sm line-clamp-2 hover:text-primary">{item.productName}</h3>
              </Link>
              <div className="flex items-center gap-1 my-1">
                <Star className="h-3 w-3 fill-primary text-primary" />
                <span className="text-xs">{(item.rating ?? 0).toFixed(1)}</span>
              </div>
              <p className="font-bold text-primary mb-2">₹{item.price.toLocaleString("en-IN")}</p>
              {item.stock === 0 && <Badge variant="destructive" className="text-xs mb-2">Out of stock</Badge>}
              <div className="flex gap-2">
                <Button data-testid={`button-move-to-cart-${item.productId}`} size="sm" className="flex-1 text-xs h-8" onClick={() => handleMoveToCart(item.productId)} disabled={item.stock === 0}>
                  <ShoppingCart className="h-3 w-3 mr-1" /> Add to Cart
                </Button>
                <Button data-testid={`button-remove-wishlist-${item.productId}`} size="sm" variant="outline" className="h-8 w-8 p-0 text-destructive" onClick={() => handleRemove(item.productId)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
