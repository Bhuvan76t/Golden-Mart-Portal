import { Link } from "wouter";
import { useListSellerProducts, useDeleteProduct, getListSellerProductsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Package, PlusCircle, Pencil, Trash2, Star } from "lucide-react";

export default function SellerProducts() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: products, isLoading } = useListSellerProducts();
  const deleteProduct = useDeleteProduct();

  const handleDelete = (id: number, name: string) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    deleteProduct.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSellerProductsQueryKey() });
        toast({ title: "Product deleted" });
      },
      onError: () => toast({ title: "Failed to delete", variant: "destructive" }),
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">My Products</h1>
        <Button asChild>
          <Link href="/seller/products/new"><PlusCircle className="h-4 w-4 mr-2" /> Add Product</Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
      ) : !products?.length ? (
        <div className="text-center py-16 border rounded-xl">
          <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">No products yet</h2>
          <p className="text-muted-foreground mb-6">Start selling by adding your first product</p>
          <Button asChild><Link href="/seller/products/new">Add Product</Link></Button>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map(product => (
            <div key={product.id} className="flex gap-4 p-4 border rounded-xl hover:shadow-sm transition-shadow" data-testid={`product-row-${product.id}`}>
              <div className="h-16 w-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><Package className="h-6 w-6 text-muted-foreground" /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold line-clamp-1">{product.name}</h3>
                <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                  <span>{product.categoryName}</span>
                  <span>·</span>
                  <span>Stock: {product.stock}</span>
                  <span>·</span>
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-primary text-primary" />
                    <span>{product.rating.toFixed(1)} ({product.reviewCount})</span>
                  </div>
                </div>
                {product.stock === 0 && <Badge variant="destructive" className="text-xs mt-1">Out of stock</Badge>}
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-bold text-primary">₹{product.price.toLocaleString("en-IN")}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" asChild data-testid={`button-edit-${product.id}`}>
                    <Link href={`/seller/products/${product.id}/edit`}><Pencil className="h-4 w-4" /></Link>
                  </Button>
                  <Button variant="outline" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(product.id, product.name)} data-testid={`button-delete-${product.id}`}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
