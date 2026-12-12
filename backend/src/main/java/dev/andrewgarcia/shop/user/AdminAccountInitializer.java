package dev.andrewgarcia.shop.user;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Registration only creates customers, so the admin who manages the catalog comes from the environment.
 * Nothing is created when the variables are empty: there is no default admin password.
 */
@Component
class AdminAccountInitializer implements ApplicationRunner {

	private final UserRepository users;
	private final PasswordEncoder passwordEncoder;
	private final String email;
	private final String password;

	AdminAccountInitializer(UserRepository users, PasswordEncoder passwordEncoder,
			@Value("${app.admin.email}") String email, @Value("${app.admin.password}") String password) {
		this.users = users;
		this.passwordEncoder = passwordEncoder;
		this.email = AuthService.normalize(email);
		this.password = password;
	}

	@Override
	public void run(ApplicationArguments args) {
		if (email.isEmpty() || password.isEmpty() || users.existsByEmail(email)) {
			return;
		}
		users.save(new User("Admin", email, passwordEncoder.encode(password), Role.ADMIN));
	}
}
