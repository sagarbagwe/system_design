import java.time.*;
import java.util.*;

public class LogPipeline {
    enum Level { DEBUG, INFO, ERROR }
    record Event(Instant time, Level level, String message) {}
    interface Sink { void append(Event event); }
    record Route(Level minimum, Sink sink) {}
    private final List<Route> routes;
    private final Clock clock;
    LogPipeline(Clock clock, List<Route> routes) {
        this.clock = clock;
        this.routes = List.copyOf(routes);
    }
    int log(Level level, String text) {
        var event = new Event(clock.instant(),level,text);
        int failed = 0;
        for (Route route : routes) {
            if (level.compareTo(route.minimum()) < 0) continue;
            try { route.sink().append(event); }
            catch (RuntimeException problem) { failed++; }
        }
        return failed;
    }
    public static void main(String[] args) {
        var list = new ArrayList<Event>();
        var logger = new LogPipeline(Clock.systemUTC(), List.of(
            new Route(Level.INFO,e -> { throw new IllegalStateException(); }),
            new Route(Level.ERROR,list::add)));
        assert logger.log(Level.DEBUG,"skip")==0;
        assert logger.log(Level.ERROR,"upstream unavailable")==1;
        assert list.size()==1;
    }
}
