package dev.andrewgarcia.shop.order;

import dev.andrewgarcia.shop.common.ResourceNotFoundException;
import dev.andrewgarcia.shop.product.Product;
import dev.andrewgarcia.shop.product.ProductRepository;
import dev.andrewgarcia.shop.user.UserRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

	private final OrderRepository orders;
	private final ProductRepository products;
	private final UserRepository users;

	OrderService(OrderRepository orders, ProductRepository products, UserRepository users) {
		this.orders = orders;
		this.products = products;
		this.users = users;
	}

	@Transactional
	public OrderResponse create(Long userId, CreateOrderRequest request) {
		// The same product sent twice becomes one line, matching the unique (order_id, product_id) constraint.
		Map<Long, Integer> quantities = request.items().stream()
				.collect(Collectors.toMap(CreateOrderRequest.Item::productId, CreateOrderRequest.Item::quantity,
						Integer::sum, LinkedHashMap::new));
		Map<Long, Product> found = products.findAllById(quantities.keySet()).stream()
				.collect(Collectors.toMap(Product::getId, Function.identity()));

		Order order = new Order(users.getReferenceById(userId));
		quantities.forEach((productId, quantity) -> {
			Product product = found.get(productId);
			if (product == null) {
				throw new ResourceNotFoundException("Product", productId);
			}
			order.addItem(product, quantity);
		});
		return OrderResponse.from(orders.save(order));
	}

	@Transactional(readOnly = true)
	public List<OrderResponse> history(Long userId) {
		return orders.findByUserIdOrderByCreatedAtDesc(userId).stream().map(OrderResponse::from).toList();
	}
}
