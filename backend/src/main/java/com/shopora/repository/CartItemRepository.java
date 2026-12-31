package com.shopora.repository;

import com.shopora.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<CartItem> findByUserIdAndProductId(Long userId, Long productId);
    List<CartItem> findByUserIdAndProductIdOrderByCreatedAtDesc(Long userId, Long productId);

    @Query("SELECT c FROM CartItem c WHERE c.user.id = :userId AND c.product.id = :productId AND " +
           "COALESCE(LOWER(TRIM(c.selectedColor)), '') = COALESCE(LOWER(TRIM(:selectedColor)), '') AND " +
           "COALESCE(LOWER(TRIM(c.selectedStorage)), '') = COALESCE(LOWER(TRIM(:selectedStorage)), '')")
    Optional<CartItem> findByUserIdAndProductVariant(
            @Param("userId") Long userId,
            @Param("productId") Long productId,
            @Param("selectedColor") String selectedColor,
            @Param("selectedStorage") String selectedStorage
    );

    void deleteByUserId(Long userId);
}
