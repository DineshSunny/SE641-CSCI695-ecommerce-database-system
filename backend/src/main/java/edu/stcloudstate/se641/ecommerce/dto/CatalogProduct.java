package edu.stcloudstate.se641.ecommerce.dto;

import java.math.BigDecimal;
import java.util.List;

public record CatalogProduct(
        Long id, String name, String description, BigDecimal price, List<Category> categories) {
    public record Category(Long id, String name) {}
}
