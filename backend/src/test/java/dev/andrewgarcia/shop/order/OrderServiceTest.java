package dev.andrewgarcia.shop.order;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import dev.andrewgarcia.shop.common.ResourceNotFoundException;
import dev.andrewgarcia.shop.product.Product;
import dev.andrewgarcia.shop.product.ProductRepository;
import dev.andrewgarcia.shop.user.Role;
import dev.andrewgarcia.shop.user.User;
import dev.andrewgarcia.shop.user.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

	@Mock
	private OrderRepository orders;

	@Mock
	private ProductRepository products;

	@Mock
	private UserRepository users;

	@InjectMocks
	private OrderService orderService;

	@Test
	void mergesRepeatedProductsIntoOneLineAndUsesCurrentPrice() {
		Product mouse = product(1L, "25.90");
		when(users.getReferenceById(7L)).thenReturn(new User("Ana", "ana@mail.com", "hash", Role.CUSTOMER));
		when(products.findAllById(Set.of(1L))).thenReturn(List.of(mouse));
		when(orders.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

		OrderResponse response = orderService.create(7L, new CreateOrderRequest(List.of(
				new CreateOrderRequest.Item(1L, 1), new CreateOrderRequest.Item(1L, 2))));

		assertThat(response.items()).singleElement().satisfies(item -> {
			assertThat(item.quantity()).isEqualTo(3);
			assertThat(item.unitPrice()).isEqualByComparingTo("25.90");
		});
		assertThat(response.total()).isEqualByComparingTo("77.70");
	}

	@Test
	void unknownProductFailsWithoutSaving() {
		when(products.findAllById(Set.of(1L, 2L))).thenReturn(List.of(product(1L, "10.00")));

		assertThatThrownBy(() -> orderService.create(7L, new CreateOrderRequest(List.of(
				new CreateOrderRequest.Item(1L, 1), new CreateOrderRequest.Item(2L, 1)))))
				.isInstanceOf(ResourceNotFoundException.class);
		verify(orders, never()).save(any());
	}

	private static Product product(Long id, String price) {
		Product product = new Product("Product " + id, null, "Test", new BigDecimal(price));
		ReflectionTestUtils.setField(product, "id", id);
		return product;
	}
}
