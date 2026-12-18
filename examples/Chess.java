import java.util.*;
import static java.lang.Math.abs;

// Standard chess with legal moves, promotion, en passant and castling.
// White letters are uppercase. Coordinates use a1 = 0.
public class Chess {
    record Move(int from, int to, char promotion) {
        static int square(String s) {
            if (!s.matches("[a-h][1-8]")) throw new IllegalArgumentException(s);
            return s.charAt(0)-'a'+8*(s.charAt(1)-'1');
        }
        static Move parse(String s) {
            if (s.length()!=4 && s.length()!=5) throw new IllegalArgumentException(s);
            return new Move(square(s.substring(0,2)), square(s.substring(2,4)),
                            s.length()==5 ? s.charAt(4) : 'q');
        }
    }
    interface Player { Move choose(String position); }
    private char[] board = ("RNBQKBNRPPPPPPPP" + ".".repeat(32) + "pppppppprnbqkbnr").toCharArray();
    private boolean white = true;
    private int ep = -1;
    private final Set<Integer> moved = new HashSet<>();
    private static boolean owns(char p, boolean side) {
        return p != '.' && Character.isUpperCase(p) == side;
    }
    private static boolean attacks(char[] b, int a, int z) {
        if (a == z) return false;
        int dx=z%8-a%8, dy=z/8-a/8;
        boolean line=dx==0 || dy==0, diag=abs(dx)==abs(dy);
        switch (Character.toLowerCase(b[a])) {
            case 'p': return abs(dx)==1 && dy==(owns(b[a],true)?1:-1);
            case 'n': return abs(dx)*abs(dy)==2;
            case 'k': return Math.max(abs(dx),abs(dy))==1;
            case 'b': if (!diag) return false; break;
            case 'r': if (!line) return false; break;
            case 'q': if (!line && !diag) return false; break;
            default: return false;
        }
        int step=Integer.signum(dx)+8*Integer.signum(dy);
        for (int i=a+step; i!=z; i+=step) if (b[i]!='.') return false;
        return true;
    }
    private static boolean threatened(char[] b, int at, boolean defender) {
        for (int i=0;i<64;i++) if (owns(b[i],!defender) && attacks(b,i,at)) return true;
        return false;
    }
    boolean check() {
        return threatened(board, new String(board).indexOf(white?'K':'k'), white);
    }
    private char[] simulate(Move m) {
        int a=m.from(), z=m.to(), d=white?8:-8;
        char piece=board[a], kind=Character.toLowerCase(piece);
        if (!owns(piece,white) || owns(board[z],white) || Character.toLowerCase(board[z])=='k') return null;
        char[] b=board.clone();
        if (kind=='p') {
            if (a%8==z%8) {
                boolean two=a/8==(white?1:6) && z-a==2*d && b[a+d]=='.';
                if (b[z]!='.' || (z-a!=d && !two)) return null;
            } else {
                if (!attacks(b,a,z) || (b[z]=='.' && ep!=z)) return null;
                if (z==ep) b[z-d]='.';
            }
            if (z/8==0 || z/8==7) {
                if ("qrbn".indexOf(m.promotion())<0) return null;
                piece=white?Character.toUpperCase(m.promotion()):m.promotion();
            }
        } else if (kind=='k' && a==(white?4:60) && abs(z-a)==2) {
            int dir=Integer.signum(z-a), rook=a+(dir==1?3:-4);
            if (moved.contains(a) || moved.contains(rook) || b[rook]!=(white?'R':'r') || check()) return null;
            for (int i=a+dir; i!=rook; i+=dir) if (b[i]!='.') return null;
            b[a]='.';
            if (threatened(b,a+dir,white)) return null;
            b[a+dir]=b[rook]; b[rook]='.';
        } else if (!attacks(b,a,z)) return null;
        b[a]='.'; b[z]=piece;
        int king=new String(b).indexOf(white?'K':'k');
        return threatened(b,king,white) ? null : b;
    }
    boolean move(String s) {
        Move m=Move.parse(s);
        char[] next=simulate(m);
        if (next==null) return false;
        ep=Character.toLowerCase(board[m.from()])=='p' && abs(m.to()-m.from())==16
            ? (m.from()+m.to())/2 : -1;
        moved.add(m.from()); moved.add(m.to());
        board=next; white=!white;
        return true;
    }
    boolean hasLegalMove() {
        for (int i=0;i<64;i++) for (int j=0;j<64;j++)
            if (simulate(new Move(i,j,'q'))!=null) return true;
        return false;
    }
    public static void main(String[] args) {
        var g=new Chess();
        assert !g.move("e2e5");
        for (String m : List.of("f2f3","e7e5","g2g4","d8h4")) assert g.move(m);
        assert g.check() && !g.hasLegalMove();
        var castle=new Chess();
        for (String m : List.of("e2e4","e7e5","g1f3","b8c6","f1c4","g8f6","e1g1")) assert castle.move(m);
        var pass=new Chess();
        for (String m : List.of("e2e4","a7a6","e4e5","d7d5","e5d6")) assert pass.move(m);
        assert pass.board[Move.square("d5")]=='.';
    }
}
