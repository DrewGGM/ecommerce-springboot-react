package dev.andrewgarcia.shop.product;

import dev.andrewgarcia.shop.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.math.BigDecimal;

@Entity
@Table(name = "products")
public class Product extends BaseEntity {

	@Column(nullable = false, length = 120)
	private String name;

	@Column(length = 2000)
	private String description;

	@Column(nullable = false, length = 60)
	private String category;

	@Column(nullable = false, precision = 12, scale = 2)
	private BigDecimal price;

	protected Product() {
	}

	public Product(String name, String description, String category, BigDecimal price) {
		update(name, description, category, price);
	}

	public void update(String name, String description, String category, BigDecimal price) {
		this.name = name;
		this.description = description;
		this.category = category;
		this.price = price;
	}

	public String getName() {
		return name;
	}

	public String getDescription() {
		return description;
	}

	public String getCategory() {
		return category;
	}

	public BigDecimal getPrice() {
		return price;
	}
}
