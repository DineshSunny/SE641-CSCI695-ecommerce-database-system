package edu.stcloudstate.se641.ecommerce.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "categories")
public class Category {
    @Id
    @Column(name = "category_id")
    private Long id;

    @Column(name = "category_name")
    private String name;

    protected Category() {}

    public Long getId() { return id; }
    public String getName() { return name; }
}
