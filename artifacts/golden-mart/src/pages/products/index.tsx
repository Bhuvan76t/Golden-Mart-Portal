import { useState } from "react";
import { Link } from "wouter";
import { useListProducts, useListCategories, useAddToCart, useAddToWishlist, getGetCartQueryKey, getGetWishlistQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Search, Star, ShoppingCart, Heart, ChevronLeft, ChevronRight } from "lucide-react";

export default function Products() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(0);

  const { data: productsPage, isLoading } = useListProducts({ search, categoryId, sortBy: sortBy as any, sortDir: sortDir as any, page, size: 12 });
  const { data: categories } = useListCategories();
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(0);
  };

  const handleAddToCart = (productId: number) => {
    if (!user) { toast({ title: "Please login to add to cart", variant: "destructive" }); return; }
    addToCart.mutate({ data: { productId, quantity: 1 } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Added to cart" });
      },
      onError: () => toast({ title: "Failed to add to cart", variant: "destructive" }),
    });
  };

  const handleAddToWishlist = (productId: number) => {
    if (!user) { toast({ title: "Please login", variant: "destructive" }); return; }
    addToWishlist.mutate({ data: { productId } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
        toast({ title: "Added to wishlist" });
      },
      onError: () => toast({ title: "Failed", variant: "destructive" }),
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">All Products</h1>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input data-testid="input-search" className="pl-9" placeholder="Search products..." value={searchInput} onChange={e => setSearchInput(e.target.value)} />
          </div>
          <Button data-testid="button-search" type="submit">Search</Button>
        </form>
        <Select value={categoryId?.toString() ?? "all"} onValueChange={v => { setCategoryId(v === "all" ? undefined : Number(v)); setPage(0); }}>
          <SelectTrigger className="w-[180px]" data-testid="select-category">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories?.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={`${sortBy}-${sortDir}`} onValueChange={v => { const [sb, sd] = v.split("-"); setSortBy(sb); setSortDir(sd); setPage(0); }}>
          <SelectTrigger className="w-[180px]" data-testid="select-sort">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="createdAt-desc">Newest First</SelectItem>
            <SelectItem value="createdAt-asc">Oldest First</SelectItem>
            <SelectItem value="price-asc">Price: Low to High</SelectItem>
            <SelectItem value="price-desc">Price: High to Low</SelectItem>
            <SelectItem value="rating-desc">Top Rated</SelectItem>
            <SelectItem value="name-asc">Name A-Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-xl" />)}
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground mb-4">{productsPage?.totalElements ?? 0} products found</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {productsPage?.content?.map(product => (
              <Card key={product.id} className="group overflow-hidden hover:shadow-lg transition-shadow" data-testid={`card-product-${product.id}`}>
                <Link href={`/products/${product.id}`}>
                  <div className="aspect-square overflow-hidden bg-muted">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No image</div>
                    )}
                  </div>
                </Link>
                <CardContent className="p-3">
                  <Link href={`/products/${product.id}`}>
                    <h3 className="font-semibold text-sm line-clamp-2 hover:text-primary transition-colors mb-1">{product.name}</h3>
                  </Link>
                  <p className="text-xs text-muted-foreground mb-1">{product.categoryName}</p>
                  <div className="flex items-center gap-1 mb-2">
                    <Star className="h-3 w-3 fill-primary text-primary" />
                    <span className="text-xs font-medium">{product.rating.toFixed(1)}</span>
                    <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-primary">₹{product.price.toLocaleString("en-IN")}</p>
                    {product.stock === 0 && <Badge variant="destructive" className="text-xs">Out of stock</Badge>}
                  </div>
                  {user?.role === "USER" && (
                    <div className="flex gap-2 mt-2">
                      <Button data-testid={`button-cart-${product.id}`} size="sm" className="flex-1 text-xs h-8" onClick={() => handleAddToCart(product.id)} disabled={product.stock === 0}>
                        <ShoppingCart className="h-3 w-3 mr-1" /> Cart
                      </Button>
                      <Button data-testid={`button-wishlist-${product.id}`} size="sm" variant="outline" className="h-8 w-8 p-0" onClick={() => handleAddToWishlist(product.id)}>
                        <Heart className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {(productsPage?.totalPages ?? 0) > 1 && (
            <div className="flex items-center justify-center gap-4 mt-8">
              <Button variant="outline" size="icon" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm">Page {page + 1} of {productsPage?.totalPages}</span>
              <Button variant="outline" size="icon" onClick={() => setPage(p => p + 1)} disabled={page + 1 >= (productsPage?.totalPages ?? 1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
