package main

import (
	"math"
	"sync"
	"time"
)

type Bucket struct {
	mu                     sync.Mutex
	capacity, rate, tokens float64
	last                   time.Time
	now                    func() time.Time
}

func NewBucket(n int, rate float64, clock func() time.Time) *Bucket {
	if n < 1 || rate <= 0 || math.IsInf(rate, 0) || math.IsNaN(rate) {
		panic("invalid limits")
	}
	return &Bucket{capacity: float64(n), rate: rate, tokens: float64(n), last: clock(), now: clock}
}
func (b *Bucket) Allow() bool {
	b.mu.Lock()
	defer b.mu.Unlock()
	now := b.now()
	if now.After(b.last) {
		b.tokens = math.Min(b.capacity, b.tokens+now.Sub(b.last).Seconds()*b.rate)
		b.last = now
	}
	if b.tokens < 1 {
		return false
	}
	b.tokens--
	return true
}
func main() {
	t := time.Unix(0, 0)
	b := NewBucket(1, 2, func() time.Time { return t })
	if !b.Allow() || b.Allow() {
		panic("capacity")
	}
	t = t.Add(500 * time.Millisecond)
	if !b.Allow() {
		panic("refill")
	}
}
