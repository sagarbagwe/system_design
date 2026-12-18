import java.util.*;
import java.util.function.Consumer;

public class LruCache<K,V> {
    private final int limit;
    private final Map<K, V> entries = new LinkedHashMap<>(16, 0.75f, true);
    private final Consumer<K> onEvict;
    LruCache(int limit, Consumer<K> onEvict) {
        if (limit < 1) throw new IllegalArgumentException();
        this.limit = limit;
        this.onEvict = Objects.requireNonNull(onEvict);
    }
    synchronized Optional<V> get(K key) { return Optional.ofNullable(entries.get(key)); }
    void put(K key, V value) {
        K victim;
        synchronized (this) {
            entries.put(Objects.requireNonNull(key), Objects.requireNonNull(value));
            if (entries.size() <= limit) return;
            var keys = entries.keySet().iterator();
            victim = keys.next();
            keys.remove();
        }
        onEvict.accept(victim);
    }
    public static void main(String[] args) {
        var evicted = new ArrayList<String>();
        var c = new LruCache<String,Integer>(2, evicted::add);
        c.put("a",1); c.put("b",2);
        assert c.get("a").orElseThrow()==1;
        c.put("c",3);
        assert c.get("b").isEmpty() && evicted.equals(List.of("b"));
        c.put("c",4);
        assert c.get("c").orElseThrow()==4 && evicted.size()==1;
    }
}
