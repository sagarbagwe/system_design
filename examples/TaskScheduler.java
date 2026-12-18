import java.util.*;

public class TaskScheduler {
    record Job(long due, long id, Runnable command) {}
    private final PriorityQueue<Job> queue = new PriorityQueue<>(
        Comparator.comparingLong(Job::due).thenComparingLong(Job::id));
    private final Map<Long,Job> pending = new HashMap<>();
    private long sequence;
    synchronized long schedule(long when, Runnable action) {
        Job job = new Job(when, ++sequence, Objects.requireNonNull(action));
        queue.add(job);
        pending.put(job.id(),job);
        return job.id();
    }
    synchronized boolean cancel(long id) { return pending.remove(id) != null; }
    private synchronized Job claim(long now) {
        while (!queue.isEmpty() && queue.peek().due() <= now) {
            Job j = queue.remove();
            if (pending.remove(j.id()) != null) return j;
        }
        return null;
    }
    List<Long> runDue(long now) {
        List<Long> failed = new ArrayList<>();
        Job next;
        while ((next = claim(now)) != null) {
            try { next.command().run(); }
            catch (RuntimeException error) { failed.add(next.id()); }
        }
        return failed;
    }
    public static void main(String[] args) {
        var s = new TaskScheduler();
        var out = new ArrayList<Integer>();
        s.schedule(5, () -> out.add(1));
        long id = s.schedule(4, () -> out.add(2));
        assert s.cancel(id);
        s.schedule(5, () -> out.add(3));
        s.runDue(4);
        assert out.isEmpty();
        s.runDue(5);
        assert out.equals(List.of(1,3));
    }
}
