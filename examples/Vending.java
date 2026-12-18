import java.util.*;

public class Vending {
    record Slot(long price, int count) {}
    record Sale(String item, long change) {}
    interface Delivery { boolean release(String slot); }
    private final Map<String,Slot> slots = new HashMap<>();
    private final Delivery delivery;
    private long credit;
    Vending(Delivery delivery) { this.delivery = delivery; }

    synchronized void stock(String code, long price, int qty) {
        if (price <= 0 || qty < 0) throw new IllegalArgumentException();
        slots.put(code,new Slot(price,qty));
    }
    synchronized void insert(long cents) {
        if (cents <= 0) throw new IllegalArgumentException();
        credit = Math.addExact(credit, cents);
    }
    synchronized long cancel() { long giveBack = credit; credit = 0; return giveBack; }
    synchronized Optional<Sale> buy(String code) {
        var s = slots.get(code);
        if (s == null || s.count() == 0 || credit < s.price()) return Optional.empty();
        if (!delivery.release(code)) return Optional.empty();
        slots.put(code,new Slot(s.price(),s.count()-1));
        credit -= s.price();
        return Optional.of(new Sale(code, cancel()));
    }
    public static void main(String[] args) {
        var machine = new Vending(slot -> true);
        machine.stock("A", 75, 1);
        machine.insert(100);
        assert machine.buy("A").orElseThrow().change() == 25;
        machine.insert(100);
        assert machine.buy("A").isEmpty() && machine.cancel() == 100;
    }
}
