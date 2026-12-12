package dev.andrewgarcia.shop.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.andrewgarcia.shop.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class AuthControllerTest extends IntegrationTest {

	@Test
	void registerCreatesCustomerWithHashedPasswordAndReturnsToken() throws Exception {
		mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content("""
				{"name": "Ana", "email": "Ana@Mail.com", "password": "secret123"}"""))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.token").isNotEmpty())
				.andExpect(jsonPath("$.user.email").value("ana@mail.com"))
				.andExpect(jsonPath("$.user.role").value("CUSTOMER"));

		User saved = users.findByEmail("ana@mail.com").orElseThrow();
		assertThat(saved.getPasswordHash()).isNotEqualTo("secret123").startsWith("$2");
	}

	@Test
	void registerRejectsDuplicateEmail() throws Exception {
		createUser("ana@mail.com", Role.CUSTOMER);

		mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content("""
				{"name": "Ana", "email": "ana@mail.com", "password": "secret123"}"""))
				.andExpect(status().isConflict());
	}

	@Test
	void registerReturnsFieldErrorsForInvalidInput() throws Exception {
		mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content("""
				{"name": "", "email": "not-an-email", "password": "short"}"""))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.errors.name").exists())
				.andExpect(jsonPath("$.errors.email").exists())
				.andExpect(jsonPath("$.errors.password").exists());
	}

	@Test
	void registerRejectsPasswordOverBcryptByteLimit() throws Exception {
		String fortyAccentedCharacters = "ñ".repeat(40);

		mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
				.content("{\"name\": \"Ana\", \"email\": \"ana@mail.com\", \"password\": \"" + fortyAccentedCharacters + "\"}"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.detail").value("Password must be at most 72 bytes"));
	}

	@Test
	void loginReturnsTokenForValidCredentials() throws Exception {
		createUser("ana@mail.com", Role.CUSTOMER);

		mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("""
				{"email": "ana@mail.com", "password": "secret123"}"""))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.token").isNotEmpty());
	}

	@Test
	void loginRejectsWrongPasswordAndUnknownEmailTheSameWay() throws Exception {
		createUser("ana@mail.com", Role.CUSTOMER);

		mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("""
				{"email": "ana@mail.com", "password": "wrong-password"}"""))
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.detail").value("Invalid email or password"));
		mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("""
				{"email": "nobody@mail.com", "password": "secret123"}"""))
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.detail").value("Invalid email or password"));
	}
}
