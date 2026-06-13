import { Link } from "wouter";
import { useListOrders } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, ChevronRight } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  SHIPPED: "bg-purple-100 text-purple-800 border-purple-200",
  DELIVERED: "bg-green-100 text-green-800 border-green-200",
  CANCELLED: "bg-red-100 text-red-800 border-red-200",
  REFUND_REQUESTED: "bg-orange-100 text-orange-800 border-orange-200",
  REFUNDED: "bg-gray-100 text-gray-800 border-gray-200",
};

export default function Orders() {
  const { data: orders, isLoading } = useListOrders();

  if (isLoading) return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-6">My Orders</h1>
      <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>
    </div>
  );

  if (!orders?.length) return (
    <div className="container mx-auto px-4 py-16 max-w-3xl text-center">
      <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
      <h2 className="text-2xl font-bold mb-2">No orders yet</h2>
      <p className="text-muted-foreground mb-6">Place your first order to see it here</p>
      <Button asChild><Link href="/products">Start Shopping</Link></Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-6">My Orders ({orders.length})</h1>
      <div className="space-y-4">
        {orders.map(order => (
          <Link key={order.id} href={`/orders/${order.id}`}>
            <div className="border rounded-xl p-4 hover:shadow-md transition-shadow cursor-pointer" data-testid={`order-${order.id}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <p className="font-semibold">Order #{order.id}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-700"}`}>
                      {order.status.replace("_", " ")}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>{order.items.length} item(s) — {order.paymentMethod === "COD" ? "Cash on Delivery" : "UPI"}</p>
                    <p className="line-clamp-1">
                      {order.items.slice(0, 2).map(i => i.productName).join(", ")}
                      {order.items.length > 2 && ` +${order.items.length - 2} more`}
                    </p>
                    <p>{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-primary text-lg" data-testid={`text-order-total-${order.id}`}>₹{order.total.toLocaleString("en-IN")}</p>
                  <ChevronRight className="h-5 w-5 text-muted-foreground ml-auto mt-2" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
