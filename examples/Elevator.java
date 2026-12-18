import java.util.*;

public class Elevator {
    static class Car {
        int floor, direction = 1;
        boolean doorsOpen;
        final NavigableSet<Integer> stops = new TreeSet<>();
        Car(int floor) { this.floor = floor; }
        void tick() {
            if (doorsOpen) { doorsOpen = false; return; }
            if (stops.remove(floor)) { doorsOpen = true; return; }
            if (stops.isEmpty()) return;
            if (direction > 0 ? stops.higher(floor) == null : stops.lower(floor) == null)
                direction *= -1;
            floor += direction;
        }
    }
    interface Dispatch { Car choose(List<Car> cars, int floor); }
    private final List<Car> cars;
    private final Dispatch dispatch;
    Elevator(List<Car> cars, Dispatch dispatch) {
        this.cars = List.copyOf(cars);
        this.dispatch = dispatch;
    }
    synchronized Car request(int floor) {
        Car car = dispatch.choose(cars, floor);
        car.stops.add(floor);
        return car;
    }
    synchronized void tick() { cars.forEach(Car::tick); }
    public static void main(String[] args) {
        var lift = new Elevator(List.of(new Car(1), new Car(9)), (cars, f) ->
            Collections.min(cars, Comparator.comparingInt(c -> Math.abs(c.floor - f))));
        var car = lift.request(7);
        assert car.floor == 9;
        lift.tick(); lift.tick(); lift.tick();
        assert car.floor == 7 && car.doorsOpen;
        lift.request(8);
        lift.tick();
        assert !car.doorsOpen && car.floor == 7;
    }
}
