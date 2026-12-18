import java.time.*;
import java.util.*;

public class Library {
    record Copy(String barcode, String isbn) {}
    record Loan(Copy copy, String user, LocalDate due) {}
    interface Rules { int days(String user); }
    final Map<String, Copy> catalog = new HashMap<>();
    final Map<String, Loan> loans = new HashMap<>();
    final Map<String, Queue<String>> holds = new HashMap<>();
    private final Rules rules;
    Library(Rules rules) { this.rules = rules; }

    synchronized void add(Copy c) {
        if (catalog.putIfAbsent(c.barcode(), c) != null) throw new IllegalArgumentException();
    }
    synchronized void reserve(String barcode, String user) {
        if (!catalog.containsKey(barcode)) throw new NoSuchElementException();
        var queue = holds.computeIfAbsent(barcode, k -> new ArrayDeque<>());
        if (!queue.contains(user)) queue.add(user);
    }
    synchronized Optional<Loan> borrow(String barcode, String user, LocalDate day) {
        var queue = holds.get(barcode);
        if (loans.containsKey(barcode) || !catalog.containsKey(barcode)) return Optional.empty();
        if (queue != null && !queue.isEmpty() && !user.equals(queue.peek())) return Optional.empty();
        var loan = new Loan(catalog.get(barcode), user, day.plusDays(rules.days(user)));
        loans.put(barcode, loan);
        if (queue != null) queue.poll();
        return Optional.of(loan);
    }
    synchronized boolean giveBack(Loan loan) { return loans.remove(loan.copy().barcode(), loan); }

    public static void main(String[] args) {
        var lib = new Library(u -> 14);
        lib.add(new Copy("A", "123"));
        var day = LocalDate.of(2026, 2, 1);
        var first = lib.borrow("A", "Mo", day).orElseThrow();
        lib.reserve("A","Lee");
        assert lib.giveBack(first);
        assert lib.borrow("A","Mo",day).isEmpty();
        assert lib.borrow("A","Lee",day).orElseThrow().due().equals(day.plusDays(14));
    }
}
