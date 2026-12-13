// Steps 5 to 7: warm-up exercises. Run with: node exercises.mjs

// Step 5: arrow functions
const double = (n) => n * 2;
const greet = (name) => `Hello, ${name}`;
const isLong = (text) => text.length > 20;
console.log(double(4));          // 8
console.log(greet("Ana"));       // Hello, Ana
console.log(isLong("short"));    // false

// Step 6: map, filter, reduce
const items = [
  { name: "Coffee sachet", price: 8 },
  { name: "Biscuit", price: 12 },
  { name: "Softdrink", price: 25 },
  { name: "Candy", price: 2 },
];
const names = items.map((item) => item.name);
const cheap = items.filter((item) => item.price < 20);
const total = items.reduce((sum, item) => sum + item.price, 0);
console.log(names);
console.log(cheap);
console.log(total);

// Step 7: destructuring and spread
const notice = { id: 1, title: "Library hours", pinned: false };
const { title } = notice;                      // pull out one field
const pinnedNotice = { ...notice, pinned: true }; // copy, then override
console.log(title);
console.log(notice, pinnedNotice);
