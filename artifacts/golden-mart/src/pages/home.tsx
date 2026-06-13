import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useListProducts, useListCategories, useAddToCart, useAddToWishlist, getGetCartQueryKey, getGetWishlistQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingCart, Heart } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: categories, isLoading: isLoadingCategories } = useListCategories();
  const { data: featuredProducts, isLoading: isLoadingProducts } = useListProducts(
    { size: 8, sortBy: 'rating' as any, sortDir: 'desc' as any }
  );

  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();

  const handleAddToCart = (e: React.MouseEvent, productId: number) => {
    e.preventDefault();
    if (!user) { toast({ title: "Please login to add to cart", variant: "destructive" }); return; }
    addToCart.mutate({ data: { productId, quantity: 1 } }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }); toast({ title: "Added to cart" }); },
      onError: () => toast({ title: "Failed to add to cart", variant: "destructive" }),
    });
  };

  const handleAddToWishlist = (e: React.MouseEvent, productId: number) => {
    e.preventDefault();
    if (!user) { toast({ title: "Please login", variant: "destructive" }); return; }
    addToWishlist.mutate({ data: { productId } }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() }); toast({ title: "Added to wishlist" }); },
      onError: () => toast({ title: "Failed", variant: "destructive" }),
    });
  };

  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Hero Section */}
      <section className="bg-primary/10 py-20 px-4 text-center">
        <div className="container mx-auto max-w-3xl">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            The Campus Marketplace You Need
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10">
            Buy, sell, and discover amazing products within your college community. Everything from textbooks to dorm essentials.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/products">
              <Button size="lg" className="h-12 px-8 text-base">Shop Now</Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" size="lg" className="h-12 px-8 text-base bg-background">Start Selling</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold tracking-tight">Shop by Category</h2>
          <Link href="/products" className="text-primary hover:underline font-medium">View All</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {isLoadingCategories ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))
          ) : (
            categories?.slice(0, 6).map((category) => (
              <Link key={category.id} href={`/products?category=${category.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer text-center h-full flex flex-col justify-center py-6">
                  <CardTitle className="text-lg">{category.name}</CardTitle>
                </Card>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold tracking-tight">Featured Products</h2>
          <Link href="/products" className="text-primary hover:underline font-medium">View All</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {isLoadingProducts ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-square rounded-xl" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))
          ) : (
            featuredProducts?.content?.map((product) => (
              <Link key={product.id} href={`/products/${product.id}`}>
                <Card className="overflow-hidden hover:border-primary/50 transition-all h-full flex flex-col group">
                  <div className="aspect-square bg-muted relative overflow-hidden">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">No image</div>
                    )}
                    {product.stock <= 5 && product.stock > 0 && (
                      <Badge variant="destructive" className="absolute top-2 right-2">Only {product.stock} left!</Badge>
                    )}
                    {product.stock === 0 && (
                      <Badge variant="secondary" className="absolute top-2 right-2">Out of Stock</Badge>
                    )}
                  </div>
                  <CardHeader className="p-4 pb-0 flex-1">
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <p className="text-xs text-muted-foreground">{product.categoryName}</p>
                      {product.rating > 0 && (
                        <div className="flex items-center text-xs font-medium">
                          <Star className="w-3 h-3 fill-primary text-primary mr-1" />
                          {product.rating.toFixed(1)}
                        </div>
                      )}
                    </div>
                    <CardTitle className="line-clamp-2 text-base leading-snug">{product.name}</CardTitle>
                  </CardHeader>
                  <CardFooter className="p-4 pt-3 mt-auto flex flex-col gap-2 items-start">
                    <p className="font-bold text-lg">₹{product.price.toLocaleString("en-IN")}</p>
                    <div className="flex gap-2 w-full">
                      <Button
                        size="sm"
                        className="flex-1 text-xs h-8"
                        disabled={product.stock === 0}
                        onClick={(e) => handleAddToCart(e, product.id)}
                      >
                        <ShoppingCart className="h-3 w-3 mr-1" /> Add to Cart
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 w-8 p-0"
                        onClick={(e) => handleAddToWishlist(e, product.id)}
                      >
                        <Heart className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
