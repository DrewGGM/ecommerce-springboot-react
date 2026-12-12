package dev.andrewgarcia.shop.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CreateOrderRequest(@NotEmpty @Size(max = 50) List<@Valid Item> items) {

	public record Item(@NotNull Long productId, @Min(1) @Max(100) int quantity) {
	}
}
