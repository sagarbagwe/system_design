package main

import (
	"container/list"
	"sync"
)

type entry struct {
	key   string
	value int
}
type LRU struct {
	mu    sync.Mutex
	max   int
	order *list.List
	byKey map[string]*list.Element
}

func NewLRU(n int) *LRU {
	if n < 1 {
		panic("invalid capacity")
	}
	return &LRU{max: n, order: list.New(), byKey: make(map[string]*list.Element)}
}
func (c *LRU) Get(key string) (int, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	n := c.byKey[key]
	if n == nil {
		return 0, false
	}
	c.order.MoveToFront(n)
	return n.Value.(entry).value, true
}
func (c *LRU) Put(key string, value int) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if n := c.byKey[key]; n != nil {
		n.Value = entry{key, value}
		c.order.MoveToFront(n)
		return
	}
	c.byKey[key] = c.order.PushFront(entry{key, value})
	if c.order.Len() > c.max {
		old := c.order.Back()
		delete(c.byKey, old.Value.(entry).key)
		c.order.Remove(old)
	}
}
func main() {
	c := NewLRU(2)
	c.Put("a", 1)
	c.Put("b", 2)
	c.Get("a")
	c.Put("c", 3)
	if _, ok := c.Get("b"); ok {
		panic("wrong eviction")
	}
}
