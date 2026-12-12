package dev.andrewgarcia.shop.user;

public record AuthResponse(String token, UserResponse user) {

	public record UserResponse(Long id, String name, String email, Role role) {
	}

	static AuthResponse of(String token, User user) {
		return new AuthResponse(token, new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole()));
	}
}
