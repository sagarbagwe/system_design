import java.util.*;

public class ATM {
    interface Bank {
        boolean authorize(String card, String pin);
        boolean debit(String card, int amount);
        void reverse(String card, int amount);
    }
    interface Dispenser { boolean dispense(int amount); }
    enum Phase { EMPTY, PIN, READY }
    private final Bank bank;
    private final Dispenser cash;
    private Phase phase = Phase.EMPTY;
    private String card;
    ATM(Bank bank, Dispenser cash) { this.bank = bank; this.cash = cash; }

    synchronized void insert(String id) {
        if (phase != Phase.EMPTY) throw new IllegalStateException();
        card = Objects.requireNonNull(id);
        phase = Phase.PIN;
    }
    synchronized boolean verify(String pin) {
        if (phase != Phase.PIN) return false;
        if (!bank.authorize(card, pin)) { eject(); return false; }
        phase = Phase.READY;
        return true;
    }
    synchronized boolean withdraw(int amount) {
        if (phase != Phase.READY || amount <= 0 || amount % 20 != 0) return false;
        try {
            if (!bank.debit(card, amount)) return false;
            if (cash.dispense(amount)) return true;
            bank.reverse(card, amount); // only a confirmed zero dispense
            return false;
        } finally { eject(); }
    }
    synchronized void eject() { phase = Phase.EMPTY; card = null; }

    public static void main(String[] args) {
        var bank = new Bank() {
            int balance = 100;
            public boolean authorize(String card, String pin) { return pin.equals("demo"); }
            public boolean debit(String card, int n) {
                if (balance < n) return false;
                balance -= n;
                return true;
            }
            public void reverse(String card, int n) { balance += n; }
        };
        var atm = new ATM(bank, amount -> false);
        atm.insert("test");
        assert !atm.withdraw(20);
        assert atm.verify("demo");
        assert !atm.withdraw(20) && bank.balance == 100;
        assert atm.phase == Phase.EMPTY;
    }
}
