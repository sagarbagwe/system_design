import java.util.*;

public class Notifier {
    record Notice(String id, String recipient, String body) {}
    record Key(String id, String recipient, String channel) {}
    interface Channel { void send(Notice notice); }
    private final Map<String, Channel> channels;
    private final Map<Key, String> delivered = new HashMap<>();
    Notifier(Map<String,Channel> channels) { this.channels = Map.copyOf(channels); }

    // One in-process dispatcher. Count only newly successful sends.
    synchronized int deliver(Notice n, Set<String> enabled) {
        int count = 0;
        for (String name : enabled) {
            Key key = new Key(n.id(), n.recipient(), name);
            if (delivered.containsKey(key)) {
                if (!delivered.get(key).equals(n.body())) throw new IllegalArgumentException();
                continue;
            }
            Channel c = Objects.requireNonNull(channels.get(name));
            c.send(n);
            delivered.put(key, n.body());
            count++;
        }
        return count;
    }
    public static void main(String[] args) {
        var sent = new ArrayList<Notice>();
        var service = new Notifier(Map.of("email",sent::add,"sms",sent::add));
        var n = new Notice("a","u","Order ready");
        assert service.deliver(n,Set.of("email"))==1;
        assert service.deliver(n,Set.of("email","sms"))==1;
        assert sent.size()==2;
    }
}
