package dev.andrewgarcia.shop.order;

import dev.andrewgarcia.shop.common.BaseEntity;
import dev.andrewgarcia.shop.product.Product;
import dev.andrewgarcia.shop.user.User;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id")
	private User user;

	@OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
	private List<OrderItem> items = new ArrayList<>();

	@Column(nullable = false, precision = 12, scale = 2)
	private BigDecimal total = BigDecimal.ZERO;

	protected Order() {
	}

	Order(User user) {
		this.user = user;
	}

	void addItem(Product product, int quantity) {
		OrderItem item = new OrderItem(this, product, quantity);
		items.add(item);
		total = total.add(item.getSubtotal());
	}

	public List<OrderItem> getItems() {
		return items;
	}

	public BigDecimal getTotal() {
		return total;
	}
}
