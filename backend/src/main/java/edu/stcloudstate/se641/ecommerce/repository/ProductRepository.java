package edu.stcloudstate.se641.ecommerce.repository;

import edu.stcloudstate.se641.ecommerce.entity.Product;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
    @EntityGraph(attributePaths = "categories")
    List<Product> findByStatusOrderById(String status);
}
