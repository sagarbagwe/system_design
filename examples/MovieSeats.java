import java.util.*;
import java.util.function.LongSupplier;

public class MovieSeats {
    record Hold(UUID id, Set<String> seats, long until) {}
    private final Set<String> layout;
    private final Set<String> sold = new HashSet<>();
    private final Map<UUID, Hold> holds = new HashMap<>();
    private final LongSupplier now;

    MovieSeats(Set<String> seats, LongSupplier now) {
        layout = Set.copyOf(seats);
        this.now = now;
    }
    synchronized Optional<Hold> hold(Set<String> selected) {
        long t = now.getAsLong();
        holds.values().removeIf(h -> h.until() <= t);
        var seats = Set.copyOf(selected);
        if (seats.isEmpty() || !layout.containsAll(seats) || !Collections.disjoint(sold,seats))
            return Optional.empty();
        for (var other : holds.values())
            if (!Collections.disjoint(other.seats(), seats)) return Optional.empty();
        var hold = new Hold(UUID.randomUUID(), seats, t + 300);
        holds.put(hold.id(),hold);
        return Optional.of(hold);
    }
    synchronized boolean confirm(UUID id) {
        var hold = holds.remove(id);
        if (hold == null || hold.until() <= now.getAsLong()) return false;
        sold.addAll(hold.seats());
        return true;
    }
    public static void main(String[] args) {
        long[] time = {0};
        var seats = new MovieSeats(Set.of("A","B"), () -> time[0]);
        var h = seats.hold(Set.of("A")).orElseThrow();
        assert seats.hold(Set.of("A","B")).isEmpty();
        time[0] = 300;
        var fresh = seats.hold(Set.of("A","B")).orElseThrow();
        assert !seats.confirm(h.id()) && seats.confirm(fresh.id());
        assert seats.hold(Set.of("B")).isEmpty();
    }
}
