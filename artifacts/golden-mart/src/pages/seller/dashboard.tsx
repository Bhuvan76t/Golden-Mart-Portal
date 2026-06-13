import { Link } from "wouter";
import { useGetSellerStats, useListSellerProducts } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, TrendingUp, Star, PlusCircle, ChevronRight } from "lucide-react";

export default function SellerDashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useGetSellerStats();
  const { data: products, isLoading: productsLoading } = useListSellerProducts();

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Seller Dashboard</h1>
          <p className="text-muted-foreground">Welcome, {user?.name}</p>
        </div>
        <Button asChild>
          <Link href="/seller/products/new">
            <PlusCircle className="h-4 w-4 mr-2" /> Add Product
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Products", value: statsLoading ? null : stats?.totalProducts, icon: Package, color: "text-blue-600" },
          { label: "Total Revenue", value: statsLoading ? null : `₹${(stats?.totalRevenue ?? 0).toLocaleString("en-IN")}`, icon: TrendingUp, color: "text-green-600" },
          { label: "Avg Rating", value: statsLoading ? null : (stats?.averageRating ?? 0).toFixed(1), icon: Star, color: "text-yellow-600" },
          { label: "Orders", value: statsLoading ? null : stats?.totalOrders, icon: Package, color: "text-purple-600" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-6">
              <Icon className={`h-6 w-6 mb-2 ${color}`} />
              {value === null ? <Skeleton className="h-8 w-16 mb-1" /> : (
                <p className="text-2xl font-bold" data-testid={`stat-${label.toLowerCase().replace(" ", "-")}`}>{value}</p>
              )}
              <p className="text-xs text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Products List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Your Products</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/seller/products">View all <ChevronRight className="h-4 w-4 ml-1" /></Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {productsLoading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />)}</div>
          ) : !products?.length ? (
            <div className="text-center py-8">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground mb-4">No products listed yet</p>
              <Button asChild><Link href="/seller/products/new">Add your first product</Link></Button>
            </div>
          ) : (
            <div className="space-y-2">
              {products.slice(0, 5).map(p => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors" data-testid={`seller-product-${p.id}`}>
                  <div className="h-10 w-10 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                    {p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" /> : <Package className="h-5 w-5 m-2.5 text-muted-foreground" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm line-clamp-1">{p.name}</p>
                    <p className="text-xs text-muted-foreground">Stock: {p.stock} · ₹{p.price.toLocaleString("en-IN")}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="h-3 w-3 fill-primary text-primary" />
                    {p.rating.toFixed(1)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
