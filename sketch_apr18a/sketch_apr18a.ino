#define led 8
#define sensor 2

void setup()
{
  pinMode(led, OUTPUT);
  pinMode(sensor, INPUT);
  Serial.begin(9600);
}

/*void loop()
{
  delay(300);
  int lectura = 0;
  lectura = digitalRead(sensor);
  //imprimir la lectura en la consola
  Serial.println(lectura);
  
  if(lectura == 1){
    digitalWrite(led, HIGH);
  }else{
    digitalWrite(led, LOW);
  }

  
}*/

int isTurned = false;

void loop() {
  int lectura = digitalRead(sensor);
  Serial.println(lectura);
    //digitalWrite(led, HIGH);

  if (Serial.available()) {
    int comando = Serial.parseInt();
    digitalWrite(led, comando);
  }

  delay(300);
}
