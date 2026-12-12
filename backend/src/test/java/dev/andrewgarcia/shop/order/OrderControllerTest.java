package dev.andrewgarcia.shop.order;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.andrewgarcia.shop.IntegrationTest;
import dev.andrewgarcia.shop.product.Product;
import dev.andrewgarcia.shop.user.Role;
import dev.andrewgarcia.shop.user.User;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

class OrderControllerTest extends IntegrationTest {

	@Test
	void createOrderWithSeveralProductsAndComputeTotal() throws Exception {
		User customer = createUser("customer@mail.com", Role.CUSTOMER);
		Product mouse = createProduct("Mouse", "Electronics", "25.90");
		Product book = createProduct("Book", "Books", "32.00");

		mockMvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, bearer(customer))
				.contentType(MediaType.APPLICATION_JSON)
				.content(order(mouse.getId(), 2, book.getId(), 1)))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.total").value(83.80))
				.andExpect(jsonPath("$.items.length()").value(2))
				.andExpect(jsonPath("$.items[0].productName").value("Mouse"))
				.andExpect(jsonPath("$.items[0].unitPrice").value(25.90));
	}

	@Test
	void historyOnlyReturnsTheAuthenticatedUsersOrders() throws Exception {
		User ana = createUser("ana@mail.com", Role.CUSTOMER);
		User bob = createUser("bob@mail.com", Role.CUSTOMER);
		Product mouse = createProduct("Mouse", "Electronics", "25.90");
		mockMvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, bearer(ana))
				.contentType(MediaType.APPLICATION_JSON).content(order(mouse.getId(), 1)))
				.andExpect(status().isCreated());
		mockMvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, bearer(bob))
				.contentType(MediaType.APPLICATION_JSON).content(order(mouse.getId(), 3)))
				.andExpect(status().isCreated());

		mockMvc.perform(get("/api/orders").header(HttpHeaders.AUTHORIZATION, bearer(ana)))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.length()").value(1))
				.andExpect(jsonPath("$[0].items[0].quantity").value(1));
	}

	@Test
	void ordersRequireAuthentication() throws Exception {
		mockMvc.perform(get("/api/orders")).andExpect(status().isUnauthorized());
		mockMvc.perform(get("/api/orders").header(HttpHeaders.AUTHORIZATION, "Bearer not-a-jwt"))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void createRejectsEmptyOrderAndUnknownProduct() throws Exception {
		String token = bearer(createUser("customer@mail.com", Role.CUSTOMER));

		mockMvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, token)
				.contentType(MediaType.APPLICATION_JSON).content("{\"items\": []}"))
				.andExpect(status().isBadRequest());
		mockMvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, token)
				.contentType(MediaType.APPLICATION_JSON).content(order(999_999L, 1)))
				.andExpect(status().isNotFound());
	}

	private static String order(Object... productIdAndQuantityPairs) {
		StringBuilder items = new StringBuilder();
		for (int i = 0; i < productIdAndQuantityPairs.length; i += 2) {
			if (i > 0) {
				items.append(',');
			}
			items.append("{\"productId\": ").append(productIdAndQuantityPairs[i])
					.append(", \"quantity\": ").append(productIdAndQuantityPairs[i + 1]).append('}');
		}
		return "{\"items\": [" + items + "]}";
	}
}
