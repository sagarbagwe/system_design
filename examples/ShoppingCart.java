import java.util.*;

public class ShoppingCart {
    record Line(String sku, long price, int quantity) {
        Line { if (price < 0 || quantity <= 0) throw new IllegalArgumentException(); }
        long subtotal() { return Math.multiplyExact(price,quantity); }
    }
    record Quote(List<Line> items, long cents) {}
    interface Discount { long savings(long subtotal); }
    final Map<String,Line> lines = new LinkedHashMap<>();
    synchronized void set(Line item) { lines.put(item.sku(),item); }
    synchronized void remove(String sku) { lines.remove(sku); }
    synchronized Quote quote(Discount rule) {
        var snapshot = List.copyOf(lines.values());
        long subtotal = snapshot.stream().mapToLong(Line::subtotal).reduce(0, Math::addExact);
        long savings = rule.savings(subtotal);
        if (savings < 0 || savings > subtotal) throw new IllegalArgumentException();
        return new Quote(snapshot, subtotal - savings);
    }
    public static void main(String[] args) {
        var cart = new ShoppingCart();
        cart.set(new Line("pen",150,3));
        var quote = cart.quote(total -> total/10);
        cart.remove("pen");
        assert quote.cents() == 405 && quote.items().size()==1;
        assert cart.quote(t -> 0).cents()==0;
    }
}
