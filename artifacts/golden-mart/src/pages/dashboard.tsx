import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useListOrders, useGetWishlist } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, Heart, User, ShoppingBag, ChevronRight } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: orders, isLoading: ordersLoading } = useListOrders();
  const { data: wishlist, isLoading: wishlistLoading } = useGetWishlist();

  const recentOrders = orders?.slice(0, 3) ?? [];

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Account</h1>
        <p className="text-muted-foreground">Welcome back, {user?.name}</p>
      </div>

      {/* Profile Card */}
      <Card className="mb-6">
        <CardHeader><CardTitle className="flex items-center gap-2"><User className="h-5 w-5" /> Profile</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Name</p>
              <p className="font-semibold" data-testid="text-username">{user?.name}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Email</p>
              <p className="font-semibold">{user?.email}</p>
            </div>
            {user?.phone && (
              <div>
                <p className="text-muted-foreground">Phone</p>
                <p className="font-semibold">{user.phone}</p>
              </div>
            )}
            <div>
              <p className="text-muted-foreground">Account Type</p>
              <p className="font-semibold capitalize">{user?.role?.toLowerCase()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card>
          <CardContent className="p-6 text-center">
            {ordersLoading ? <Skeleton className="h-8 w-16 mx-auto mb-2" /> : (
              <p className="text-3xl font-bold text-primary" data-testid="text-order-count">{orders?.length ?? 0}</p>
            )}
            <p className="text-sm text-muted-foreground mt-1 flex items-center justify-center gap-1">
              <ShoppingBag className="h-4 w-4" /> Total Orders
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            {wishlistLoading ? <Skeleton className="h-8 w-16 mx-auto mb-2" /> : (
              <p className="text-3xl font-bold text-primary" data-testid="text-wishlist-count">{wishlist?.items?.length ?? 0}</p>
            )}
            <p className="text-sm text-muted-foreground mt-1 flex items-center justify-center gap-1">
              <Heart className="h-4 w-4" /> Wishlist Items
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2"><Package className="h-5 w-5" /> Recent Orders</CardTitle>
            <Button variant="ghost" size="sm" asChild><Link href="/orders">View all <ChevronRight className="h-4 w-4 ml-1" /></Link></Button>
          </div>
        </CardHeader>
        <CardContent>
          {ordersLoading ? (
            <div className="space-y-3">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />)}</div>
          ) : !recentOrders.length ? (
            <div className="text-center py-6">
              <p className="text-muted-foreground text-sm">No orders yet</p>
              <Button asChild size="sm" className="mt-3"><Link href="/products">Shop Now</Link></Button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map(order => (
                <Link key={order.id} href={`/orders/${order.id}`}>
                  <div className="flex justify-between items-center p-3 rounded-lg hover:bg-muted transition-colors cursor-pointer">
                    <div>
                      <p className="font-medium text-sm">Order #{order.id}</p>
                      <p className="text-xs text-muted-foreground">{order.items.length} item(s) · {new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm text-primary">₹{order.total.toLocaleString("en-IN")}</p>
                      <p className="text-xs text-muted-foreground">{order.status}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
