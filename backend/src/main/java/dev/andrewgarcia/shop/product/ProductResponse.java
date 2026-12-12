package dev.andrewgarcia.shop.product;

import java.math.BigDecimal;

public record ProductResponse(Long id, String name, String description, String category, BigDecimal price) {

	static ProductResponse from(Product product) {
		return new ProductResponse(product.getId(), product.getName(), product.getDescription(),
				product.getCategory(), product.getPrice());
	}
}
