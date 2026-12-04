package edu.stcloudstate.se641.ecommerce.controller;

import edu.stcloudstate.se641.ecommerce.dto.CatalogProduct;
import edu.stcloudstate.se641.ecommerce.service.CatalogService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CatalogController {
    private final CatalogService catalog;

    public CatalogController(CatalogService catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/api/products")
    public List<CatalogProduct> listProducts() {
        return catalog.listProducts();
    }
}
