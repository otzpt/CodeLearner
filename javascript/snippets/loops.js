// start; keep going while this is true; after every lap
for (let i = 0; i < 3; i++) {
  console.log(i);               // 0, 1, 2
}

let total = 0;                  // made before the loop, so it is kept
for (let i = 1; i <= 4; i++) {
  total += i;
}
console.log("total", total);

while (true) {                  // until a break
  total -= 3;
  if (total < 0) break;         // leaves the loop
  if (total % 2 === 0) continue;    // goes straight to the next lap
  console.log("odd", total);
}
