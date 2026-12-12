package dev.andrewgarcia.shop.security;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/** HS256 needs a key of at least 256 bits, so a short secret fails at startup instead of at the first login. */
@Validated
@ConfigurationProperties("app.jwt")
public record JwtProperties(@NotNull @Size(min = 32) String secret, @NotNull Duration ttl) {
}
