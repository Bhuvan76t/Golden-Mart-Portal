import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation, useParams } from "wouter";
import { useListCategories, useCreateProduct, useUpdateProduct, useGetProduct, getListSellerProductsQueryKey, getGetProductQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  description: z.string().optional(),
  price: z.coerce.number().positive("Price must be positive"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  imageUrl: z.string().url("Enter a valid URL").or(z.literal("")).optional(),
  categoryId: z.coerce.number({ required_error: "Select a category" }),
});

type FormData = z.infer<typeof schema>;

export default function SellerProductForm() {
  const params = useParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const isEdit = !!id;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: categories } = useListCategories();
  const { data: product } = useGetProduct(id!, { query: { queryKey: getGetProductQueryKey(id!), enabled: isEdit } });
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "", price: 0, stock: 0, imageUrl: "", categoryId: 0 },
  });

  useEffect(() => {
    if (product && isEdit) {
      form.reset({
        name: product.name,
        description: product.description ?? "",
        price: product.price,
        stock: product.stock,
        imageUrl: product.imageUrl ?? "",
        categoryId: product.categoryId,
      });
    }
  }, [product, isEdit]);

  const onSubmit = (data: FormData) => {
    const body = { name: data.name, description: data.description, price: data.price, stock: data.stock, imageUrl: data.imageUrl || undefined, categoryId: data.categoryId };
    if (isEdit) {
      updateProduct.mutate({ id: id!, data: body }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListSellerProductsQueryKey() });
          toast({ title: "Product updated" });
          setLocation("/seller/products");
        },
        onError: (err: any) => toast({ title: "Failed", description: err?.data?.error, variant: "destructive" }),
      });
    } else {
      createProduct.mutate({ data: body }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListSellerProductsQueryKey() });
          toast({ title: "Product created" });
          setLocation("/seller/products");
        },
        onError: (err: any) => toast({ title: "Failed", description: err?.data?.error, variant: "destructive" }),
      });
    }
  };

  const isPending = createProduct.isPending || updateProduct.isPending;

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Link href="/seller/products" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to products
      </Link>
      <h1 className="text-3xl font-bold mb-6">{isEdit ? "Edit Product" : "Add New Product"}</h1>

      <Card>
        <CardHeader><CardTitle>{isEdit ? "Update product details" : "Product details"}</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Product Name</FormLabel>
                  <FormControl><Input data-testid="input-name" placeholder="e.g. Wireless Earbuds" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl><Textarea data-testid="textarea-description" placeholder="Describe your product..." rows={4} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="price" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price (₹)</FormLabel>
                    <FormControl><Input data-testid="input-price" type="number" min="0" step="0.01" placeholder="0.00" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="stock" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stock Quantity</FormLabel>
                    <FormControl><Input data-testid="input-stock" type="number" min="0" placeholder="0" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <FormField control={form.control} name="categoryId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={v => field.onChange(Number(v))} value={field.value ? String(field.value) : ""}>
                    <FormControl>
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories?.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="imageUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel>Image URL (optional)</FormLabel>
                  <FormControl><Input data-testid="input-image-url" type="url" placeholder="https://example.com/image.jpg" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              {form.watch("imageUrl") && (
                <div className="h-32 w-32 rounded-lg overflow-hidden bg-muted">
                  <img src={form.watch("imageUrl")!} alt="Preview" className="w-full h-full object-cover" onError={e => (e.currentTarget.style.display = "none")} />
                </div>
              )}
              <div className="flex gap-3">
                <Button data-testid="button-submit" type="submit" disabled={isPending} className="flex-1">
                  {isPending ? "Saving..." : isEdit ? "Update Product" : "Add Product"}
                </Button>
                <Button type="button" variant="outline" asChild><Link href="/seller/products">Cancel</Link></Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
