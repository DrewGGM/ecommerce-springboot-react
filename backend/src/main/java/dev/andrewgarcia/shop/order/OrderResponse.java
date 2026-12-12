package dev.andrewgarcia.shop.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(Long id, Instant createdAt, BigDecimal total, List<Item> items) {

	public record Item(Long productId, String productName, int quantity, BigDecimal unitPrice) {
	}

	static OrderResponse from(Order order) {
		List<Item> items = order.getItems().stream()
				.map(item -> new Item(item.getProduct().getId(), item.getProduct().getName(), item.getQuantity(),
						item.getUnitPrice()))
				.toList();
		return new OrderResponse(order.getId(), order.getCreatedAt(), order.getTotal(), items);
	}
}
