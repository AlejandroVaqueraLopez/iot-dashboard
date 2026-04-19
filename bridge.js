const mqtt = require("mqtt");
const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");
require('dotenv').config();
//serial
const SERIAL_PORT = "COM4"; 
const BAUD_RATE = 9600;

const port = new SerialPort({
  path: SERIAL_PORT,
  baudRate: BAUD_RATE,
});

const parser = port.pipe(new ReadlineParser({ delimiter: "\n" }));
//hive
const MQTT_HOST = process.env.MQTT_HOST;
const MQTT_USER = process.env.MQTT_USER;
const MQTT_PASS = process.env.MQTT_PASS;

const TOPIC_SENSOR = "iot/sensor";
const TOPIC_COMMAND = "iot/command";

//connect
const client = mqtt.connect(MQTT_HOST, {
  username: MQTT_USER,
  password: MQTT_PASS,
  reconnectPeriod: 2000,
});

//subscribe to COMMAND (topic)
client.on("connect", () => {
  console.log("connected to hive");
  client.subscribe(TOPIC_COMMAND, (err) => {
    if (err) console.error("subscribe error:", err);
    else console.log(`subscribed to ${TOPIC_COMMAND}`);
  });
});

client.on("error", (err) => {
  console.error("mqtt error:", err.message);
});

//arduino -> hive
//publish to hive
parser.on("data", (data) => {
  const clean = data.trim();
  console.log("From Arduino:", clean);

  // try to parse number (0/1)
  let payload;

  if (!isNaN(clean)) {
    payload = { sensor: parseInt(clean) };
  } else {
    payload = { raw: clean };
  }

  client.publish(TOPIC_SENSOR, JSON.stringify(payload), { qos: 1 }, (err) => {
    if (err) console.error("publish error:", err);
    else console.log("sent to hive:", payload);
  });
});

//arduino <- hive
//if response from hive, send it to arduino
client.on("message", (topic, message) => {
    try {
        const msg = JSON.parse(message.toString());

        console.log("command from hive:", msg);

        if (msg.led !== undefined) {
        const value = parseInt(msg.led);

        port.write(value + "\n");

        console.log("sent to arduino:", value);
        }

    } catch (e) {
        console.error("JSON error:", e.message);
    }
});

//serial messages
port.on("open", () => {
  console.log(`serial port opened: ${SERIAL_PORT}`);
});

port.on("error", (err) => {
  console.error("serial error:", err.message);
});