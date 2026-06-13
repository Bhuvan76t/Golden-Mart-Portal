---
name: Hibernate JPQL Enum Fix
description: How to fix SemanticException for enum references in JPQL with Hibernate 6.x
---

## The Problem
Hibernate 6.x throws `SemanticException: Could not interpret path expression 'com.example.Model.InnerEnum.VALUE'` when fully-qualified inner enum constants are used directly in JPQL @Query strings.

## The Fix
Use a named `@Param` parameter instead:

```java
// WRONG - Hibernate 6 can't resolve this
@Query("SELECT ... WHERE o.status != com.goldenmart.model.Order.OrderStatus.CANCELLED")
Double sumRevenue();

// CORRECT - pass enum as parameter
@Query("SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.status != :status")
Double sumRevenue(@Param("status") Order.OrderStatus status);
```

Then call it with: `orderRepository.sumRevenue(Order.OrderStatus.CANCELLED)`

**Why:** Hibernate 6 changed how it resolves path expressions in HQL/JPQL. Inner class enum references via fully-qualified names are broken; named parameters work reliably.
