import { useParams, Link } from "wouter";
import { useGetOrder, useCancelOrder, getListOrdersQueryKey, getGetOrderQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Package, ArrowLeft, MapPin, CreditCard, CheckCircle2, Truck, Box, XCircle } from "lucide-react";

const STATUS_STEPS = ["CONFIRMED", "SHIPPED", "DELIVERED"];

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-300",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-300",
  SHIPPED: "bg-purple-100 text-purple-800 border-purple-300",
  DELIVERED: "bg-green-100 text-green-800 border-green-300",
  CANCELLED: "bg-red-100 text-red-800 border-red-300",
  REFUND_REQUESTED: "bg-orange-100 text-orange-800 border-orange-300",
  REFUNDED: "bg-gray-100 text-gray-800 border-gray-300",
};

export default function OrderDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: order, isLoading, refetch } = useGetOrder(id, { query: { queryKey: getGetOrderQueryKey(id), enabled: !isNaN(id) } });
  const cancelOrder = useCancelOrder();

  const canCancel = order && !["CANCELLED", "DELIVERED", "REFUNDED"].includes(order.status);

  const handleCancel = () => {
    cancelOrder.mutate({ id }, {
      onSuccess: () => {
        refetch();
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        toast({ title: "Order cancelled" });
      },
      onError: (err: any) => toast({ title: "Failed", description: err?.data?.error, variant: "destructive" }),
    });
  };

  if (isLoading) return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Skeleton className="h-8 w-48 mb-6" />
      <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
    </div>
  );

  if (!order) return <div className="container mx-auto px-4 py-8 text-center">Order not found</div>;

  const statusIdx = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Link href="/orders" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Order #{order.id}</h1>
          <p className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
        <span className={`text-sm px-3 py-1 rounded-full border font-semibold ${STATUS_COLORS[order.status]}`} data-testid="text-order-status">
          {order.status.replace("_", " ")}
        </span>
      </div>

      {/* Status Timeline */}
      {!["CANCELLED", "REFUND_REQUESTED", "REFUNDED"].includes(order.status) && (
        <div className="flex items-center justify-between mb-8 px-4">
          {STATUS_STEPS.map((step, idx) => {
            const done = statusIdx >= idx;
            const current = statusIdx === idx;
            return (
              <div key={step} className="flex flex-col items-center gap-1 flex-1">
                <div className={`h-8 w-8 rounded-full flex items-center justify-center ${done ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                  {step === "CONFIRMED" && <CheckCircle2 className="h-4 w-4" />}
                  {step === "SHIPPED" && <Truck className="h-4 w-4" />}
                  {step === "DELIVERED" && <Box className="h-4 w-4" />}
                </div>
                <span className={`text-xs font-medium ${current ? "text-primary" : done ? "text-foreground" : "text-muted-foreground"}`}>{step}</span>
                {idx < STATUS_STEPS.length - 1 && (
                  <div className={`absolute h-0.5 w-full ${done ? "bg-primary" : "bg-muted"}`} style={{ display: "none" }} />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Items */}
      <div className="border rounded-xl p-4 mb-4">
        <h2 className="font-semibold mb-3">Items</h2>
        <div className="space-y-3">
          {order.items.map(item => (
            <div key={item.productId} className="flex gap-3 items-center">
              <div className="h-12 w-12 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                {item.imageUrl ? <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover" /> : <Package className="h-6 w-6 m-3 text-muted-foreground" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm line-clamp-1">{item.productName}</p>
                <p className="text-xs text-muted-foreground">Qty: {item.quantity} × ₹{item.price.toLocaleString("en-IN")}</p>
              </div>
              <p className="font-semibold text-sm">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
            </div>
          ))}
        </div>
        <Separator className="my-3" />
        <div className="flex justify-between font-bold">
          <span>Total</span>
          <span className="text-primary" data-testid="text-order-total">₹{order.total.toLocaleString("en-IN")}</span>
        </div>
      </div>

      {/* Delivery Address */}
      <div className="border rounded-xl p-4 mb-4">
        <h2 className="font-semibold mb-2 flex items-center gap-2"><MapPin className="h-4 w-4" /> Delivery Address</h2>
        <p className="text-sm text-muted-foreground" data-testid="text-address">
          {order.street}, {order.city}, {order.state} — {order.pincode}<br />
          Phone: {order.phone}
        </p>
      </div>

      {/* Payment */}
      <div className="border rounded-xl p-4 mb-6">
        <h2 className="font-semibold mb-2 flex items-center gap-2"><CreditCard className="h-4 w-4" /> Payment</h2>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">{order.paymentMethod === "COD" ? "Cash on Delivery" : "UPI"}</span>
          <Badge variant={order.paymentStatus === "PAID" ? "default" : "secondary"} className="text-xs">{order.paymentStatus}</Badge>
        </div>
      </div>

      {canCancel && (
        <Button data-testid="button-cancel-order" variant="destructive" className="w-full" onClick={handleCancel} disabled={cancelOrder.isPending}>
          <XCircle className="h-4 w-4 mr-2" />
          {cancelOrder.isPending ? "Cancelling..." : "Cancel Order"}
        </Button>
      )}
    </div>
  );
}
