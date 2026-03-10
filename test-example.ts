// Test file for the Find All Assignments extension
// Try right-clicking on any variable name and selecting "Find All Assignments"

// Example 1: Simple variable assignments
let count = 0;
count = 5;
count = 10;
count = count + 1;

// Example 2: Property assignments
const obj = {
  name: 'John',
  age: 30
};
obj.name = 'Jane';
obj.age = 31;

// Example 3: Destructuring assignments
const { name, age } = obj;
let x, y;
({ x, y } = { x: 1, y: 2 });

// Example 4: Compound assignments
let total = 100;
total += 50;
total -= 20;
total *= 2;

// Example 5: Array element assignments
const arr = [1, 2, 3];
arr[0] = 10;
arr[1] = 20;

// Example 6: Assignment in function parameters
function greet(message = 'Hello') {
  console.log(message);
}

// Example 7: Multiple assignments
let a, b, c;
a = b = c = 0;

// Example 8: Nested property assignments
const nested = {
  data: {
    value: 0
  }
};
nested.data.value = 42;

// Try clicking on 'count', 'obj', 'name', 'total', 'arr', etc.
// and use "Find All Assignments" from the context menu
