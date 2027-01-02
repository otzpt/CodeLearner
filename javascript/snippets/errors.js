function half(n) {
  if (n % 2 !== 0) {
    throw new Error(`${n} is odd`);     // your own error
  }
  return n / 2;
}

try {
  console.log(half(10));
  console.log(half(7));
  console.log("never gets here");
} catch (error) {
  console.log("problem:", error.message);
} finally {
  console.log("always runs");
}

try {
  missing();
} catch (error) {
  console.log(error.name);              // what kind of error it was
}
