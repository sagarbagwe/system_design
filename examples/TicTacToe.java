import java.util.*;

public class TicTacToe {
    enum Status { PLAYING, X_WINS, O_WINS, DRAW }
    interface Rules { boolean won(int lineSum, int size); }
    private final int size;
    private final int[] rows, cols;
    private final Set<Long> occupied = new HashSet<>();
    private int diagonal, other, turn = 1;
    private Status status = Status.PLAYING;
    private final Rules rules;
    TicTacToe(int n, Rules rules) {
        if (n < 1) throw new IllegalArgumentException();
        size = n; rows = new int[n]; cols = new int[n]; this.rules = rules;
    }
    synchronized Status move(int r, int c) {
        if (status != Status.PLAYING) throw new IllegalStateException();
        if (r < 0 || c < 0 || r >= size || c >= size || !occupied.add((long) r * size + c))
            throw new IllegalArgumentException();
        rows[r] += turn; cols[c] += turn;
        if (r == c) diagonal += turn;
        if (r + c == size - 1) other += turn;
        if (rules.won(rows[r],size) || rules.won(cols[c],size) ||
            rules.won(diagonal,size) || rules.won(other,size))
            status = turn == 1 ? Status.X_WINS : Status.O_WINS;
        else if (occupied.size() == (long)size * size) status = Status.DRAW;
        turn *= -1;
        return status;
    }
    public static void main(String[] args) {
        var g = new TicTacToe(3, (sum,n) -> Math.abs(sum) == n);
        g.move(0,0); g.move(0,1); g.move(1,1); g.move(0,2);
        assert g.move(2,2) == Status.X_WINS;
        try { g.move(1,2); throw new AssertionError(); } catch (IllegalStateException expected) {}
    }
}
