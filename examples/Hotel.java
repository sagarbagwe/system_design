import java.time.LocalDate;
import java.util.*;

public class Hotel {
    record Stay(UUID id, String room, LocalDate start, LocalDate end) {
        boolean overlaps(LocalDate a, LocalDate b) { return start.isBefore(b) && a.isBefore(end); }
    }
    interface Pricing { long cents(String room, LocalDate night); }
    private final Set<String> rooms;
    private final Pricing pricing;
    private final Map<UUID, Stay> stays = new HashMap<>();
    Hotel(Set<String> rooms, Pricing pricing) { this.rooms = Set.copyOf(rooms); this.pricing = pricing; }

    synchronized Optional<Stay> reserve(String room, LocalDate a, LocalDate b) {
        if (!a.isBefore(b) || !rooms.contains(room)) throw new IllegalArgumentException();
        for (Stay s : stays.values())
            if (s.room().equals(room) && s.overlaps(a,b)) return Optional.empty();
        var stay = new Stay(UUID.randomUUID(), room, a, b);
        stays.put(stay.id(),stay);
        return Optional.of(stay);
    }
    long quote(Stay stay) {
        return stay.start().datesUntil(stay.end()).mapToLong(day -> pricing.cents(stay.room(),day))
            .reduce(0, Math::addExact);
    }
    synchronized boolean cancel(UUID id) { return stays.remove(id) != null; }
    public static void main(String[] args) {
        var h = new Hotel(Set.of("1"), (room, night) -> 8000);
        var d = LocalDate.of(2026, 7, 1);
        var first = h.reserve("1",d,d.plusDays(2)).orElseThrow();
        assert h.quote(first)==16000;
        assert h.reserve("1",d.plusDays(1),d.plusDays(3)).isEmpty();
        assert h.reserve("1",d.plusDays(2),d.plusDays(3)).isPresent();
        assert h.cancel(first.id());
    }
}
