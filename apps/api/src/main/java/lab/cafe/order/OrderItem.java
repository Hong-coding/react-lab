package lab.cafe.order;

public record OrderItem(long id, long productId, String productName, int unitPrice, int quantity) {
}
