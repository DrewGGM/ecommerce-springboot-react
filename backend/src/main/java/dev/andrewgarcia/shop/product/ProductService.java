package dev.andrewgarcia.shop.product;

import dev.andrewgarcia.shop.common.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

	private final ProductRepository products;

	ProductService(ProductRepository products) {
		this.products = products;
	}

	@Transactional(readOnly = true)
	public Page<ProductResponse> search(ProductFilter filter, Pageable pageable) {
		return products.findAll(filter.toSpecification(), pageable).map(ProductResponse::from);
	}

	@Transactional(readOnly = true)
	public ProductResponse get(Long id) {
		return ProductResponse.from(find(id));
	}

	@Transactional
	public ProductResponse create(ProductRequest request) {
		Product product = new Product(request.name(), request.description(), request.category(), request.price());
		return ProductResponse.from(products.save(product));
	}

	@Transactional
	public ProductResponse update(Long id, ProductRequest request) {
		Product product = find(id);
		product.update(request.name(), request.description(), request.category(), request.price());
		return ProductResponse.from(product);
	}

	@Transactional
	public void delete(Long id) {
		products.delete(find(id));
	}

	private Product find(Long id) {
		return products.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product", id));
	}
}
