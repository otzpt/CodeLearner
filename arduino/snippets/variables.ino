int count = 0;                 // outside the functions: keeps its value
const int LED = 13;            // never changes: good for pin numbers
uint8_t small = 254;           // always 1 byte: 0 to 255

void setup() {
  Serial.begin(9600);
}

void loop() {
  int fresh = 0;               // inside: starts again at every loop
  count++;
  fresh++;
  small++;                     // after 255 comes 0, with no warning
  Serial.print(count);
  Serial.print(" ");
  Serial.print(fresh);
  Serial.print(" ");
  Serial.println(small);
}
// On an Uno an int goes up to 32767. For millis(), use unsigned long.
