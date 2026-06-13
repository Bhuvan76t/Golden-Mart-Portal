import { useParams } from "wouter";
import { useGetProduct, useListReviews, useAddToCart, useAddToWishlist, useCreateReview, getGetCartQueryKey, getGetWishlistQueryKey, getListReviewsQueryKey, getGetProductQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Star, ShoppingCart, Heart, Package, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

function StarRating({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} type="button" onClick={() => onChange?.(n)} className={onChange ? "cursor-pointer" : ""}>
          <Star className={`h-5 w-5 ${n <= value ? "fill-primary text-primary" : "text-muted-foreground"}`} />
        </button>
      ))}
    </div>
  );
}

export default function ProductDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: product, isLoading } = useGetProduct(id, { query: { queryKey: getGetProductQueryKey(id), enabled: !isNaN(id) } });
  const { data: reviews } = useListReviews({ productId: id }, { query: { enabled: !isNaN(id), queryKey: getListReviewsQueryKey({ productId: id }) } });

  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const createReview = useCreateReview();

  const [qty, setQty] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const handleAddToCart = () => {
    if (!user) { toast({ title: "Please login", variant: "destructive" }); return; }
    addToCart.mutate({ data: { productId: id, quantity: qty } }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }); toast({ title: "Added to cart" }); },
      onError: () => toast({ title: "Failed", variant: "destructive" }),
    });
  };

  const handleAddToWishlist = () => {
    if (!user) { toast({ title: "Please login", variant: "destructive" }); return; }
    addToWishlist.mutate({ data: { productId: id } }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() }); toast({ title: "Added to wishlist" }); },
      onError: () => toast({ title: "Failed", variant: "destructive" }),
    });
  };

  const handleSubmitReview = () => {
    createReview.mutate({ data: { productId: id, rating: reviewRating, comment: reviewComment } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListReviewsQueryKey({ productId: id }) });
        setReviewComment("");
        setReviewRating(5);
        toast({ title: "Review submitted" });
      },
      onError: (err: any) => toast({ title: "Failed", description: err?.data?.error, variant: "destructive" }),
    });
  };

  if (isLoading) return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-8">
        <Skeleton className="aspect-square rounded-xl" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </div>
  );

  if (!product) return <div className="container mx-auto px-4 py-8 text-center">Product not found</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/products" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to products
      </Link>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {/* Image */}
        <div className="aspect-square rounded-xl overflow-hidden bg-muted">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="h-20 w-20 text-muted-foreground" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-4">
          <div>
            <Badge variant="secondary" className="mb-2">{product.categoryName}</Badge>
            <h1 className="text-3xl font-bold mb-2" data-testid="text-product-name">{product.name}</h1>
            <p className="text-sm text-muted-foreground">by {product.sellerName}</p>
          </div>

          <div className="flex items-center gap-2">
            <StarRating value={Math.round(product.rating)} />
            <span className="font-medium">{product.rating.toFixed(1)}</span>
            <span className="text-muted-foreground text-sm">({product.reviewCount} reviews)</span>
          </div>

          <p className="text-4xl font-bold text-primary" data-testid="text-price">₹{product.price.toLocaleString("en-IN")}</p>

          {product.description && <p className="text-muted-foreground leading-relaxed">{product.description}</p>}

          <div className="flex items-center gap-2">
            {product.stock > 0 ? (
              <Badge className="bg-green-500 hover:bg-green-500">In Stock ({product.stock})</Badge>
            ) : (
              <Badge variant="destructive">Out of Stock</Badge>
            )}
          </div>

          {user?.role === "USER" && product.stock > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">Quantity:</span>
                <div className="flex items-center gap-2 border rounded-lg">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setQty(q => Math.max(1, q - 1))}>-</Button>
                  <span className="w-8 text-center" data-testid="text-quantity">{qty}</span>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</Button>
                </div>
              </div>
              <div className="flex gap-3">
                <Button data-testid="button-add-to-cart" className="flex-1" onClick={handleAddToCart} disabled={addToCart.isPending}>
                  <ShoppingCart className="h-4 w-4 mr-2" /> Add to Cart
                </Button>
                <Button data-testid="button-add-to-wishlist" variant="outline" onClick={handleAddToWishlist}>
                  <Heart className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <Separator className="mb-8" />
      <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>

      {user?.role === "USER" && (
        <div className="bg-muted/50 rounded-xl p-6 mb-8">
          <h3 className="font-semibold mb-4">Write a Review</h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm mb-2">Rating</p>
              <StarRating value={reviewRating} onChange={setReviewRating} />
            </div>
            <Textarea data-testid="textarea-review" value={reviewComment} onChange={e => setReviewComment(e.target.value)} placeholder="Share your experience..." rows={3} />
            <Button data-testid="button-submit-review" onClick={handleSubmitReview} disabled={createReview.isPending}>
              {createReview.isPending ? "Submitting..." : "Submit Review"}
            </Button>
          </div>
        </div>
      )}

      {!reviews?.length ? (
        <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
      ) : (
        <div className="space-y-4">
          {reviews?.map(review => (
            <div key={review.id} className="border rounded-xl p-4" data-testid={`review-${review.id}`}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-semibold">{review.userName}</p>
                  <StarRating value={review.rating} />
                </div>
                <p className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString("en-IN")}</p>
              </div>
              {review.comment && <p className="text-muted-foreground mt-2">{review.comment}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
