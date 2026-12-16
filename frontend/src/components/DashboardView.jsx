import React from 'react';
import { useRehavaBluetooth } from '../hooks/useRehavaBluetooth';

const FSR_ZONES = [
  { label: 'FSR 1 (Zone 1)', key: 0 },
  { label: 'FSR 2 (Zone 2)', key: 1 },
  { label: 'FSR 3 (Zone 3)', key: 2 },
  { label: 'FSR 4 (Zone 4)', key: 3 },
];

export default function DashboardView() {
  const { status, isConnected, sensorData, connect, disconnect } = useRehavaBluetooth();

  const fsrValues = sensorData?.fsr || [0, 0, 0, 0];
  const accValues = sensorData?.acc || [0, 0, 0];
  const gyroValues = sensorData?.gyro || [0, 0, 0];
  const mpuReady = Boolean(sensorData?.mpu);

  const avgPressure = Math.round(
    fsrValues.reduce((sum, val) => sum + val, 0) / fsrValues.length
  );
  const avgPercentage = Math.min(100, Math.round((avgPressure / 4095) * 100));

  return (
    <div className="space-y-7 animate-in fade-in duration-200">
      {/* Page Title & BLE Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Live Hardware Telemetry
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Right Foot AFO Setup (1x MPU-6050 + 4x FSR-402 via ESP32-S3 BLE)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status Pill */}
          <div className="flex items-center gap-2 bg-white border border-slate-200/80 px-4 py-2.5 rounded-2xl text-xs shadow-2xs">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
              }`}
            ></span>
            <span className="text-slate-700 font-mono font-bold">
              {isConnected ? 'REHAVA_RIGHT_FOOT Active' : status}
            </span>
          </div>

          {/* BLE Connect / Disconnect Button */}
          {!isConnected ? (
            <button
              type="button"
              onClick={connect}
              className="bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-xs px-5 py-3 rounded-2xl shadow-md transition flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <span>📡</span>
              <span>Connect Right Foot</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={disconnect}
              className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs px-5 py-3 rounded-2xl shadow-md transition flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <span>Disconnect</span>
            </button>
          )}
        </div>
      </div>

      {/* Real-time Hardware Readings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Plantar Pressure Node (4x FSR 402) */}
        <div className="bg-white p-7 rounded-[2rem] border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-pink-600 uppercase tracking-wider">
                Foot Contact Sensors
              </span>
              <span className="text-[11px] bg-pink-50 text-pink-700 font-bold px-3 py-1 rounded-full border border-pink-100">
                4x FSR 402
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Real-time 4-Zone Plantar Ground Pressure (Mean Load)
            </p>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="text-5xl font-black text-slate-900 tracking-tight">
                {avgPressure}
              </span>
              <span className="text-sm font-bold text-slate-400">
                / 4095 ADC ({avgPercentage}%)
              </span>
            </div>

            {/* Individual 4 FSR Bars */}
            <div className="mt-6 space-y-3.5">
              {FSR_ZONES.map((zone) => {
                const rawVal = fsrValues[zone.key] ?? 0;
                const pct = Math.min(100, Math.round((rawVal / 4095) * 100));
                return (
                  <div key={zone.key}>
                    <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                      <span>{zone.label}</span>
                      <span className="font-mono text-slate-500">
                        {rawVal} <span className="text-slate-400">({pct}%)</span>
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-pink-500 to-rose-500 h-full rounded-full transition-all duration-100"
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <span>ADC Resolution: 12-bit</span>
            <span className={isConnected ? 'text-pink-600 font-bold' : 'text-slate-400'}>
              {isConnected ? 'Insole Telemetry Live' : 'Waiting for BLE'}
            </span>
          </div>
        </div>

        {/* Kinematic Angle Node (MPU 6050) */}
        <div className="bg-white p-7 rounded-[2rem] border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-700 uppercase tracking-wider">
                Ankle Kinematics Node
              </span>
              <span
                className={`text-[11px] font-bold px-3 py-1 rounded-full border ${
                  mpuReady
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {mpuReady ? 'MPU-6050 OK' : 'MPU-6050 Offline'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Gyroscope Angular Velocity &amp; Linear Acceleration
            </p>

            {/* Gyroscope X, Y, Z */}
            <div className="mt-5">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">
                Gyroscope (°/s)
              </span>
              <div className="grid grid-cols-3 gap-3">
                {['X (PITCH)', 'Y (ROLL)', 'Z (YAW)'].map((axis, idx) => (
                  <div
                    key={axis}
                    className="bg-slate-50/80 p-3.5 rounded-2xl border border-slate-100"
                  >
                    <span className="text-[10px] font-bold text-slate-400 block mb-1">
                      {axis}
                    </span>
                    <div className="text-2xl font-black text-slate-900">
                      {Number(gyroValues[idx] ?? 0).toFixed(1)}
                      <span className="text-xs font-bold text-slate-400 ml-0.5">°/s</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Accelerometer X, Y, Z */}
            <div className="mt-4">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">
                Accelerometer (g)
              </span>
              <div className="grid grid-cols-3 gap-3">
                {['ACC X', 'ACC Y', 'ACC Z'].map((axis, idx) => (
                  <div
                    key={axis}
                    className="bg-slate-50/80 p-3.5 rounded-2xl border border-slate-100"
                  >
                    <span className="text-[10px] font-bold text-slate-400 block mb-1">
                      {axis}
                    </span>
                    <div className="text-xl font-extrabold text-slate-700">
                      {Number(accValues[idx] ?? 0).toFixed(2)}
                      <span className="text-xs font-bold text-slate-400 ml-0.5">g</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <span>BLE Stream Rate: 10 Hz</span>
            <span className={mpuReady ? 'text-pink-600 font-bold' : 'text-slate-400'}>
              {mpuReady ? 'Kinematics Active' : 'Check I2C Wiring'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}