package dev.andrewgarcia.shop.product;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.andrewgarcia.shop.IntegrationTest;
import dev.andrewgarcia.shop.user.Role;
import dev.andrewgarcia.shop.user.User;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

class ProductControllerTest extends IntegrationTest {

	private static final String PRODUCT_JSON = """
			{"name": "Desk Lamp", "description": "LED", "category": "Home", "price": 34.90}""";

	@Test
	void searchIsPublicAndCombinesNameCategoryAndPriceRange() throws Exception {
		createProduct("Wireless Mouse", "Electronics", "25.90");
		createProduct("Gaming Mouse", "Electronics", "70.00");
		createProduct("Mouse Pad", "Office", "10.00");
		createProduct("Keyboard", "Electronics", "40.00");

		mockMvc.perform(get("/api/products")
				.param("name", "mouse")
				.param("category", "electronics")
				.param("minPrice", "20")
				.param("maxPrice", "50"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.content[*].name", contains("Wireless Mouse")))
				.andExpect(jsonPath("$.page.totalElements").value(1));
	}

	@Test
	void searchTreatsWildcardsLiterallyAndRejectsUnknownSort() throws Exception {
		createProduct("Wireless Mouse", "Electronics", "25.90");

		mockMvc.perform(get("/api/products").param("name", "_"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.page.totalElements").value(0));
		mockMvc.perform(get("/api/products").param("sort", "unknownField"))
				.andExpect(status().isBadRequest());
	}

	@Test
	void getReturnsProductOr404() throws Exception {
		Product product = createProduct("Keyboard", "Electronics", "40.00");

		mockMvc.perform(get("/api/products/{id}", product.getId()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.name").value("Keyboard"));
		mockMvc.perform(get("/api/products/{id}", product.getId() + 1))
				.andExpect(status().isNotFound());
	}

	@Test
	void writesRequireAdminRole() throws Exception {
		User customer = createUser("customer@mail.com", Role.CUSTOMER);

		mockMvc.perform(post("/api/products").contentType(MediaType.APPLICATION_JSON).content(PRODUCT_JSON))
				.andExpect(status().isUnauthorized());
		mockMvc.perform(post("/api/products").header(HttpHeaders.AUTHORIZATION, bearer(customer))
				.contentType(MediaType.APPLICATION_JSON).content(PRODUCT_JSON))
				.andExpect(status().isForbidden());
	}

	@Test
	void adminCanCreateUpdateAndDelete() throws Exception {
		String admin = bearer(createUser("admin@mail.com", Role.ADMIN));

		mockMvc.perform(post("/api/products").header(HttpHeaders.AUTHORIZATION, admin)
				.contentType(MediaType.APPLICATION_JSON).content(PRODUCT_JSON))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.price").value(34.90));
		Long id = products.findAll().getFirst().getId();

		mockMvc.perform(put("/api/products/{id}", id).header(HttpHeaders.AUTHORIZATION, admin)
				.contentType(MediaType.APPLICATION_JSON).content("""
						{"name": "Desk Lamp Pro", "category": "Home", "price": 49.00}"""))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.name").value("Desk Lamp Pro"));

		mockMvc.perform(delete("/api/products/{id}", id).header(HttpHeaders.AUTHORIZATION, admin))
				.andExpect(status().isNoContent());
		assertThat(products.findById(id)).isEmpty();
	}

	@Test
	void createRejectsInvalidProduct() throws Exception {
		String admin = bearer(createUser("admin@mail.com", Role.ADMIN));

		mockMvc.perform(post("/api/products").header(HttpHeaders.AUTHORIZATION, admin)
				.contentType(MediaType.APPLICATION_JSON).content("""
						{"name": "", "category": "Home", "price": 0}"""))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors.name").exists())
				.andExpect(jsonPath("$.errors.price").exists());
	}

	@Test
	void deletingAProductThatWasOrderedIsAConflict() throws Exception {
		User customer = createUser("customer@mail.com", Role.CUSTOMER);
		String admin = bearer(createUser("admin@mail.com", Role.ADMIN));
		Product product = createProduct("Keyboard", "Electronics", "40.00");
		mockMvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, bearer(customer))
				.contentType(MediaType.APPLICATION_JSON)
				.content("{\"items\": [{\"productId\": " + product.getId() + ", \"quantity\": 1}]}"))
				.andExpect(status().isCreated());

		mockMvc.perform(delete("/api/products/{id}", product.getId()).header(HttpHeaders.AUTHORIZATION, admin))
				.andExpect(status().isConflict());
	}
}
