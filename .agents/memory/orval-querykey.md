---
name: Orval QueryKey Required
description: React Query v5 + Orval generated hooks require queryKey in UseQueryOptions
---

## The Problem
When passing `{ query: { enabled: boolean } }` to Orval-generated hooks, TypeScript complains:
`Property 'queryKey' is missing in type '{ enabled: boolean; }' but required in type 'UseQueryOptions'`

## The Fix
Use the exported `getXxxQueryKey()` helper alongside the option:

```ts
import { useGetProduct, getGetProductQueryKey } from "@workspace/api-client-react";

useGetProduct(id, { query: { queryKey: getGetProductQueryKey(id), enabled: !isNaN(id) } });
```

For hooks with no params (useGetCart, useGetMe, etc.):
```ts
import { useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
useGetCart({ query: { queryKey: getGetCartQueryKey(), enabled: !!user } });
```

For sort/filter string params that have union types, cast with `as any`:
```ts
useListProducts({ sortBy: sortBy as any, sortDir: sortDir as any })
```

**Why:** TanStack Query v5 made queryKey required in UseQueryOptions. Orval v7 generates typed wrappers but doesn't strip this requirement, so you must supply it explicitly.
