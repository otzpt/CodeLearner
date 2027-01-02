const points = 64;

if (points >= 80) {
  console.log("great");
} else if (points >= 50) {         // only looked at if the first was false
  console.log("good");
} else {
  console.log("try again");
}

// && and     || or     ! not
if (points > 0 && points % 2 === 0) {       // === compares, = stores
  console.log("positive and even");
}

console.log(points >= 50 ? "pass" : "fail");  // picks one of two values

console.log("5" == 5, "5" === 5);  // == converts first: use ===
