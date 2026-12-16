import { useState, useRef, useCallback } from 'react';

const SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
const CHARACTERISTIC_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a8';

export function useRehavaBluetooth() {
  const [status, setStatus] = useState('Disconnected');
  const [isConnected, setIsConnected] = useState(false);
  const [sensorData, setSensorData] = useState({
    fsr: [0, 0, 0, 0],
    mpu: false,
    acc: [0, 0, 0],
    gyro: [0, 0, 0],
  });

  const deviceRef = useRef(null);

  const connect = useCallback(async () => {
    if (!navigator.bluetooth) {
      setStatus('Web Bluetooth not supported in this browser (use Chrome/Edge)');
      return;
    }

    try {
      setStatus('Searching for REHAVA_RIGHT_FOOT...');
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ name: 'REHAVA_RIGHT_FOOT' }],
        optionalServices: [SERVICE_UUID],
      });

      deviceRef.current = device;

      device.addEventListener('gattserverdisconnected', () => {
        setIsConnected(false);
        setStatus('Disconnected');
      });

    setStatus('Connecting...');
    let server = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
    try {
        server = await device.gatt.connect();
        break;
    } catch (err) {
        if (attempt === 3) throw err;
        await new Promise((r) => setTimeout(r, 400));
    }
    }

    await new Promise((r) => setTimeout(r, 300));
    const service = await server.getPrimaryService(SERVICE_UUID);
    const characteristic = await service.getCharacteristic(CHARACTERISTIC_UUID);

      await characteristic.startNotifications();
      characteristic.addEventListener('characteristicvaluechanged', (event) => {
        const decoder = new TextDecoder('utf-8');
        const rawJson = decoder.decode(event.target.value);
        try {
          const parsed = JSON.parse(rawJson);
          setSensorData(parsed);
        } catch (err) {
          console.warn('Invalid JSON packet:', rawJson);
        }
      });

      setIsConnected(true);
      setStatus('Connected');
    } catch (error) {
      console.error('BLE Connection Error:', error);
      setStatus(error.name === 'NotFoundError' ? 'Selection cancelled' : 'Connection failed');
      setIsConnected(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    if (deviceRef.current && deviceRef.current.gatt.connected) {
      deviceRef.current.gatt.disconnect();
    }
    setIsConnected(false);
    setStatus('Disconnected');
  }, []);

  return { status, isConnected, sensorData, connect, disconnect };
}