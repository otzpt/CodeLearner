void setup() {                  // runs once, when the board powers on
  Serial.begin(9600);           // opens the connection to the computer
  Serial.println("ready");      // println ends the line, print does not
}

void loop() {                   // runs again and again (here, 3 times)
  Serial.print("time: ");
  Serial.println(millis());     // milliseconds since power-on
  delay(1000);                  // waits 1 second
}
