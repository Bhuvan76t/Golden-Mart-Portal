---
name: Spring Lazy Loading Fix
description: Preventing LazyInitializationException when mapping JPA entities to DTOs in service layer
---

## The Problem
When `productRepository.findXxx()` returns entities and then you map them to DTOs (accessing lazy associations like `product.getCategory()`), Hibernate throws `LazyInitializationException: could not initialize proxy - no Session` because the repository transaction already closed.

## The Fix
Add `@Transactional(readOnly = true)` at the service class level:

```java
@Service
@Transactional(readOnly = true)  // keeps session open for the whole service method
@RequiredArgsConstructor
public class ProductService {
    // all @Query methods now run inside the same transaction as DTO mapping
    
    @Transactional  // override for write operations
    public ProductDto create(ProductRequest req, User seller) { ... }
}
```

**Why:** Spring Data JPA opens a transaction per repository method by default. When the method returns, the session closes. If DTOs access lazy associations after the repo call, the session is gone. Class-level @Transactional keeps the session open for the full service method duration.
