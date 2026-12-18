import java.util.*;

public class Expenses {
    interface Split { Map<String, Long> shares(long cents, List<String> people); }
    record Expense(String id, String payer, long cents, Map<String, Long> shares) {
        Expense { shares = Map.copyOf(shares); }
    }
    static final Split EQUAL = (amount, people) -> {
        int n = people.size();
        if (n == 0 || new HashSet<>(people).size() != n) throw new IllegalArgumentException();
        var parts = new HashMap<String, Long>();
        for (int i=0; i<n; i++)
            parts.put(people.get(i), amount/n + (i < amount%n ? 1 : 0));
        return parts;
    };
    private final Map<String, Expense> ledger = new LinkedHashMap<>();

    synchronized void recordExpense(Expense e) {
        long sum = 0;
        for (long s : e.shares().values()) {
            if (s < 0) throw new IllegalArgumentException();
            sum = Math.addExact(sum, s);
        }
        if (e.cents() <= 0 || sum != e.cents()) throw new IllegalArgumentException();
        var prior = ledger.putIfAbsent(e.id(), e);
        if (prior != null && !prior.equals(e)) throw new IllegalStateException("ID reused");
    }
    synchronized Map<String,Long> balances() {
        var result = new HashMap<String, Long>();
        for (var e : ledger.values()) {
            result.merge(e.payer(), e.cents(), Math::addExact);
            e.shares().forEach((person, n) -> result.merge(person, -n, Math::addExact));
        }
        return Map.copyOf(result);
    }
    public static void main(String[] args) {
        var group = new Expenses();
        var e = new Expense("1","A",100,EQUAL.shares(100,List.of("A","B","C")));
        group.recordExpense(e);
        group.recordExpense(e);
        assert group.balances().equals(Map.of("A",66L,"B",-33L,"C",-33L));
    }
}
