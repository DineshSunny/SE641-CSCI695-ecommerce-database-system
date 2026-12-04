package edu.stcloudstate.se641.ecommerce.service;

import edu.stcloudstate.se641.ecommerce.dto.CatalogProduct;
import edu.stcloudstate.se641.ecommerce.entity.Category;
import edu.stcloudstate.se641.ecommerce.entity.Product;
import edu.stcloudstate.se641.ecommerce.repository.ProductRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CatalogService {
    private final ProductRepository products;

    public CatalogService(ProductRepository products) {
        this.products = products;
    }

    @Transactional(readOnly = true)
    public List<CatalogProduct> listProducts() {
        return products.findByStatusOrderById("ACTIVE").stream()
                .map(CatalogService::toResponse)
                .toList();
    }

    private static CatalogProduct toResponse(Product product) {
        List<CatalogProduct.Category> categories = product.getCategories().stream()
                .sorted(Comparator.comparing(Category::getId))
                .map(category -> new CatalogProduct.Category(category.getId(), category.getName()))
                .toList();
        return new CatalogProduct(product.getId(), product.getName(), product.getDescription(),
                product.getPrice(), categories);
    }
}
