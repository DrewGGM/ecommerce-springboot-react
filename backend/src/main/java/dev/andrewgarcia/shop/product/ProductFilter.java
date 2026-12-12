package dev.andrewgarcia.shop.product;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.data.jpa.domain.Specification;

/** Optional search criteria; each one that is present narrows the result. */
public record ProductFilter(String name, String category, BigDecimal minPrice, BigDecimal maxPrice) {

	Specification<Product> toSpecification() {
		List<Specification<Product>> criteria = new ArrayList<>();
		if (name != null && !name.isBlank()) {
			String escaped = name.trim().toLowerCase(Locale.ROOT).replaceAll("([\\\\%_])", "\\\\$1");
			criteria.add((root, query, cb) -> cb.like(cb.lower(root.get("name")), "%" + escaped + "%", '\\'));
		}
		if (category != null && !category.isBlank()) {
			String value = category.trim().toLowerCase(Locale.ROOT);
			criteria.add((root, query, cb) -> cb.equal(cb.lower(root.get("category")), value));
		}
		if (minPrice != null) {
			criteria.add((root, query, cb) -> cb.greaterThanOrEqualTo(root.get("price"), minPrice));
		}
		if (maxPrice != null) {
			criteria.add((root, query, cb) -> cb.lessThanOrEqualTo(root.get("price"), maxPrice));
		}
		return Specification.allOf(criteria);
	}
}
