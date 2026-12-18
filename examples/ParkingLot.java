import java.util.*;

public class ParkingLot {
    record Spot(int id, int size) {}
    record Ticket(long id, String plate, Spot spot, long start) {}
    interface Fee { long cents(long minutes); }

    private final List<Spot> spots;
    private final Map<String, Ticket> active = new HashMap<>();
    private final Fee fee;
    private long nextId;

    ParkingLot(List<Spot> spots, Fee fee) {
        this.spots = List.copyOf(spots);
        this.fee = fee;
        if (spots.stream().map(Spot::id).distinct().count() != spots.size())
            throw new IllegalArgumentException("duplicate spot");
    }
    synchronized Optional<Ticket> enter(String plate, int size, long now) {
        if (size <= 0 || active.containsKey(plate)) return Optional.empty();
        var occupied = new HashSet<Spot>();
        active.values().forEach(t -> occupied.add(t.spot()));
        return spots.stream().filter(s -> s.size() >= size && !occupied.contains(s))
            .min(Comparator.comparingInt(Spot::size)).map(s -> {
                var ticket = new Ticket(++nextId, plate, s, now);
                active.put(plate, ticket);
                return ticket;
            });
    }
    synchronized long exit(Ticket t, long now) {
        if (!t.equals(active.get(t.plate())) || now < t.start()) throw new IllegalArgumentException();
        long amount = fee.cents(now - t.start());
        active.remove(t.plate());
        return amount;
    }
    public static void main(String[] args) {
        var lot = new ParkingLot(List.of(new Spot(1, 2)), m -> 200 * ((m + 59) / 60));
        var t = lot.enter("A", 1, 10).orElseThrow();
        assert lot.enter("B", 1, 11).isEmpty();
        assert lot.exit(t, 75) == 400;
        assert lot.enter("B", 2, 80).isPresent();
    }
}
