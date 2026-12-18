import java.util.function.LongSupplier;

public class TokenBucket {
    private final double capacity, perSecond;
    private final LongSupplier nanos;
    private double available;
    private long last;
    TokenBucket(int capacity, double perSecond, LongSupplier nanos) {
        if (capacity < 1 || !Double.isFinite(perSecond) || perSecond <= 0)
            throw new IllegalArgumentException();
        this.capacity = capacity;
        this.available = capacity;
        this.perSecond = perSecond;
        this.nanos = nanos;
        last = nanos.getAsLong();
    }
    synchronized boolean allow(int cost) {
        if (cost <= 0 || cost > capacity) throw new IllegalArgumentException();
        long now = nanos.getAsLong(), elapsed = now-last;
        if (elapsed > 0) {
            available = Math.min(capacity, available + elapsed/1e9 * perSecond);
            last = now;
        }
        if (available < cost) return false;
        available -= cost;
        return true;
    }
    public static void main(String[] args) {
        long[] t = {0};
        var quota = new TokenBucket(3, 2, () -> t[0]);
        assert quota.allow(3) && !quota.allow(1);
        t[0] += 250_000_000L;
        assert !quota.allow(1);
        t[0] += 250_000_000L;
        assert quota.allow(1);
        t[0] += 10_000_000_000L;
        assert quota.allow(3) && !quota.allow(1);
    }
}
