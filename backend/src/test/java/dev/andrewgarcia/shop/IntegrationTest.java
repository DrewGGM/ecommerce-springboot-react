package dev.andrewgarcia.shop;

import dev.andrewgarcia.shop.order.OrderRepository;
import dev.andrewgarcia.shop.product.Product;
import dev.andrewgarcia.shop.product.ProductRepository;
import dev.andrewgarcia.shop.security.TokenService;
import dev.andrewgarcia.shop.user.Role;
import dev.andrewgarcia.shop.user.User;
import dev.andrewgarcia.shop.user.UserRepository;
import java.math.BigDecimal;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

/** Full application against a real PostgreSQL container; every test starts from empty tables. */
@SpringBootTest(properties = "app.jwt.secret=test-secret-with-at-least-32-bytes!!")
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
public abstract class IntegrationTest {

	protected static final String PASSWORD = "secret123";

	@Autowired
	protected MockMvc mockMvc;

	@Autowired
	protected UserRepository users;

	@Autowired
	protected ProductRepository products;

	@Autowired
	protected OrderRepository orders;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private TokenService tokenService;

	@BeforeEach
	void cleanDatabase() {
		orders.deleteAll();
		products.deleteAll();
		users.deleteAll();
	}

	protected User createUser(String email, Role role) {
		return users.save(new User("Test User", email, passwordEncoder.encode(PASSWORD), role));
	}

	protected Product createProduct(String name, String category, String price) {
		return products.save(new Product(name, null, category, new BigDecimal(price)));
	}

	protected String bearer(User user) {
		return "Bearer " + tokenService.issue(user);
	}
}
