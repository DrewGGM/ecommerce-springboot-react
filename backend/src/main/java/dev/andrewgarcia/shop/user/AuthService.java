package dev.andrewgarcia.shop.user;

import dev.andrewgarcia.shop.security.TokenService;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

	private final UserRepository users;
	private final PasswordEncoder passwordEncoder;
	private final TokenService tokens;

	AuthService(UserRepository users, PasswordEncoder passwordEncoder, TokenService tokens) {
		this.users = users;
		this.passwordEncoder = passwordEncoder;
		this.tokens = tokens;
	}

	@Transactional
	public AuthResponse register(RegisterRequest request) {
		// BCrypt only accepts 72 bytes; accented characters take two, so the character limit is not enough.
		if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at most 72 bytes");
		}
		String email = normalize(request.email());
		if (users.existsByEmail(email)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
		}
		User user = users.save(new User(request.name().trim(), email, passwordEncoder.encode(request.password()),
				Role.CUSTOMER));
		return AuthResponse.of(tokens.issue(user), user);
	}

	@Transactional(readOnly = true)
	public AuthResponse login(LoginRequest request) {
		// Same message for an unknown email and a wrong password.
		User user = users.findByEmail(normalize(request.email()))
				.filter(found -> passwordEncoder.matches(request.password(), found.getPasswordHash()))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
		return AuthResponse.of(tokens.issue(user), user);
	}

	static String normalize(String email) {
		return email.trim().toLowerCase(Locale.ROOT);
	}
}
