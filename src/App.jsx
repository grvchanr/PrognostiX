import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Activity, 
  AlertTriangle, 
  Thermometer, 
  Volume2,
  Zap, 
  Bell,
  Cpu,
  PlayCircle,
  StopCircle
} from 'lucide-react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';

// --- MOCK DATA UTILITIES ---
const INITIAL_MACHINES = [
  { id: 'M-101', name: 'Hydraulic Press P-100', health: 94, status: 'healthy', rul: 1240, prob: 2, type: 'Press' },
  { id: 'M-102', name: 'CNC Milling M-45', health: 76, status: 'warning', rul: 412, prob: 18, type: 'Milling' },
  { id: 'M-103', name: 'Industrial Turbine T-09', health: 42, status: 'critical', rul: 48, prob: 64, type: 'Turbine' },
  { id: 'M-104', name: 'Conveyor System C-12', health: 98, status: 'healthy', rul: 2100, prob: 1, type: 'Conveyor' }
];

const INITIAL_ALERTS = [];

const generatePoint = (prev, min, max, jitter = 0.05) => {
  const change = (Math.random() - 0.5) * (max - min) * jitter;
  let val = prev + change;
  return parseFloat(Math.max(min, Math.min(max, val)).toFixed(2));
};

// --- COMPONENTS ---

const StatusBadge = ({ status }) => {
  const styles = {
    healthy: 'bg-[#ecfdf5] text-[#10b981] border-[#10b981]/20',
    warning: 'bg-[#fffbeb] text-[#f59e0b] border-[#f59e0b]/20',
    critical: 'bg-[#fef2f2] text-[#ef4444] border-[#ef4444]/20'
  };
  return (
    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase border ${styles[status]} tracking-widest`}>
      {status}
    </span>
  );
};

const SensorChart = ({ title, data, dataKey, color, icon: Icon, unit }) => (
  <div className="bg-[#ffffff] border border-[#e5e7eb] p-5 rounded-2xl flex flex-col h-[260px] transition-all hover:shadow-lg hover:border-[#d1d5db] relative group">
    <div className="flex justify-between items-start mb-4 relative z-10">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-gray-50 border border-gray-100 shadow-sm">
          <Icon size={18} style={{ color }} />
        </div>
        <h4 className="text-[#6b7280] text-[12px] font-bold uppercase tracking-widest">{title}</h4>
      </div>
      <div className="text-right">
        <span className="text-[#111827] font-mono font-black text-2xl tracking-tight">
          {data[data.length - 1]?.[dataKey]}
        </span>
        <span className="text-[#6b7280] text-xs font-bold ml-1.5 uppercase">{unit}</span>
      </div>
    </div>
    <div className="flex-1 min-h-0 relative z-0 mt-2">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id={`gradient-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.25}/>
              <stop offset="100%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
          <XAxis 
            dataKey="time" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fill: '#9ca3af', fontWeight: 600 }}
            tickMargin={10}
            minTickGap={20}
          />
          <YAxis 
            domain={['dataMin', 'dataMax']} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fill: '#9ca3af', fontWeight: 600 }}
            tickMargin={10}
            tickFormatter={(val) => Number.isInteger(val) ? val : val.toFixed(1)}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '13px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' }}
            itemStyle={{ color: '#111827', fontWeight: 800, fontFamily: 'monospace' }}
            labelStyle={{ display: 'none' }}
            cursor={{ stroke: color, strokeWidth: 1, strokeDasharray: '3 3' }}
          />
          <Area 
            type="monotoneX" 
            dataKey={dataKey} 
            stroke={color} 
            fillOpacity={1} 
            fill={`url(#gradient-${dataKey})`} 
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </div>
);

export default function App() {
  const [machines, setMachines] = useState(INITIAL_MACHINES);
  const [selectedId, setSelectedId] = useState('M-103');
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [history, setHistory] = useState([]);
  
  // AI Insights State
  const [aiInsights, setAiInsights] = useState(['Initializing predictive models...']);
  const [insightIndex, setInsightIndex] = useState(0);

  // Demo Mode State
  const [isDemoMode, setIsDemoMode] = useState(false);
  const demoTickRef = useRef(0);
  const isDemoModeRef = useRef(isDemoMode);
  const selectedIdRef = useRef(selectedId);
  
  useEffect(() => {
    isDemoModeRef.current = isDemoMode;
    selectedIdRef.current = selectedId;
  }, [isDemoMode, selectedId]);

  // AI Insight Cycler
  useEffect(() => {
    const cycler = setInterval(() => {
      setInsightIndex(prev => prev + 1);
    }, 3000);
    return () => clearInterval(cycler);
  }, []);

  // Work Order State
  const [isExecuting, setIsExecuting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleExecuteWorkOrder = () => {
    setIsExecuting(true);
    
    if (isDemoMode && selectedId === 'M-103') {
      demoTickRef.current = 0;
    }

    setTimeout(() => {
      setIsExecuting(false);
      setShowSuccess(true);
      
      // Fast stabilize system UI status
      setMachines(prev => prev.map(m => m.id === selectedId ? {
        ...m, health: 98, status: 'healthy', rul: 2400, prob: 1
      } : m));

      // Clear alerts immediately
      setAlerts(prev => prev.filter(a => a.machineId !== selectedId));

      // Force flat graphs visually
      const timestamp = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setHistory(prev => {
        return [...prev, { time: timestamp, vib: 1.8, temp: 62, sound: 52, cur: 10.5 }].slice(-30);
      });

      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
      
    }, 1500);
  };

  const toggleDemo = () => {
    if (!isDemoMode) {
      setIsDemoMode(true);
      setSelectedId('M-103');
      demoTickRef.current = 0;
      setAlerts(prev => prev.filter(a => a.machineId !== 'M-103'));
      setMachines(prev => prev.map(m => m.id === 'M-103' ? {
        ...m, health: 100, status: 'healthy', rul: 2400, prob: 2
      } : m));
      const timestamp = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setHistory([{ time: timestamp, vib: 2.0, temp: 65, sound: 55, cur: 11.5 }]);
    } else {
      setIsDemoMode(false);
    }
  };

  const selectedMachine = useMemo(() => 
    machines.find(m => m.id === selectedId) || machines[0], [machines, selectedId]
  );

  // Simulation Loop
  useEffect(() => {
    const interval = setInterval(() => {
      const timestamp = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      
      const demoMode = isDemoModeRef.current;
      const curSelectedId = selectedIdRef.current;

      if (demoMode) {
        demoTickRef.current += 1;
      }
      const t = demoTickRef.current;

      let targetVib = 2.4, targetTemp = 72, targetSound = 65, targetCur = 12.5;
      let targetHealth = 100, targetProb = 0;

      if (demoMode) {
        if (t <= 5) {
          // Phase 1: Healthy
          targetVib = 2.0; targetTemp = 65; targetSound = 55; targetCur = 11.5;
          targetHealth = 100; targetProb = 2;
        } else if (t <= 12) {
          // Phase 2: Slight vibration increase
          targetVib = 2.0 + (t - 5) * 0.4;
          targetTemp = 65 + (t - 5) * 1;
          targetSound = 55 + (t - 5) * 1.5;
          targetCur = 11.5 + (t - 5) * 0.1;
          targetHealth = 98 - (t - 5) * 2;
          targetProb = 2 + (t - 5) * 2;
        } else if (t <= 20) {
          // Phase 3: Temp rising
          targetVib = 4.8 + (t - 12) * 0.2;
          targetTemp = 72 + (t - 12) * 2.5;
          targetSound = 65 + (t - 12) * 1.5; 
          targetCur = 12.2 + (t - 12) * 0.3;
          targetHealth = 84 - (t - 12) * 3;
          targetProb = 16 + (t - 12) * 4;
        } else if (t <= 30) {
          // Phase 4 & 5: Warning to Critical
          targetVib = 6.4 + (t - 20) * 0.4;
          targetTemp = 92 + (t - 20) * 3;
          targetSound = 77 + (t - 20) * 2;
          targetCur = 14.6 + (t - 20) * 0.5;
          targetHealth = 60 - (t - 20) * 4.5;
          targetProb = 48 + (t - 20) * 4;
        } else {
          // Sustained Critical state
          targetVib = 10.4; targetTemp = 122; targetSound = 97; targetCur = 19.6;
          targetHealth = 15; targetProb = 88;
        }
      }

      setMachines(prevMachines => {
        const updatedMachines = prevMachines.map(m => {
          if (demoMode && m.id === 'M-103') {
            return { 
              ...m, 
              health: Math.max(0, targetHealth), 
              prob: Math.min(100, targetProb), 
              status: targetHealth > 80 ? 'healthy' : targetHealth > 50 ? 'warning' : 'critical',
              rul: Math.max(0, Math.floor(targetHealth * 24))
            };
          }
          // Normal behavior
          const jitter = (Math.random() - 0.5) * 0.2;
          const newHealth = Math.max(0, Math.min(100, parseFloat((m.health + jitter).toFixed(1))));
          return { ...m, health: newHealth, status: newHealth > 80 ? 'healthy' : newHealth > 50 ? 'warning' : 'critical' };
        });

        setHistory(prevHist => {
          const last = prevHist.length > 0 ? prevHist[prevHist.length - 1] : { vib: 2.4, temp: 72, sound: 65, cur: 12.5 };
          
          let newData;
          if (demoMode && curSelectedId === 'M-103') {
            const ease = (curr, target, maxStep) => {
              const diff = target - curr;
              const step = Math.sign(diff) * Math.min(Math.abs(diff), maxStep);
              return curr + step + (Math.random() - 0.5) * 0.2; 
            };

            newData = {
              time: timestamp,
              vib: parseFloat(Math.max(0, ease(last.vib, targetVib, 0.4)).toFixed(2)),
              temp: parseFloat(Math.max(0, ease(last.temp, targetTemp, 2.0)).toFixed(2)),
              sound: parseFloat(Math.max(0, ease(last.sound, targetSound, 1.5)).toFixed(2)),
              cur: parseFloat(Math.max(0, ease(last.cur, targetCur, 0.5)).toFixed(2)),
            };
          } else {
            newData = {
              time: timestamp,
              vib: generatePoint(last.vib, 1.5, 8.5, 0.1),
              temp: generatePoint(last.temp, 60, 105, 0.05),
              sound: generatePoint(last.sound, 50, 95, 0.08),
              cur: generatePoint(last.cur, 10, 18, 0.03),
            };
          }

          // Evaluate condition-based dynamic alerts
          setAlerts(prevAlerts => {
            let active = [...prevAlerts];
            
            const evaluateAlert = (condition, id, machineId, type, msg) => {
              const exists = active.find(a => a.id === id);
              if (condition) {
                if (!exists) {
                  // Add new alert at the top
                  active.unshift({ id, machineId, type, msg, time: timestamp });
                }
              } else {
                // Remove alert if condition no longer met
                active = active.filter(a => a.id !== id);
              }
            };

            // Health rules for all machines
            updatedMachines.forEach(m => {
              evaluateAlert(m.health < 50, `health-${m.id}`, m.id, 'critical', `Asset health critically low (${Math.round(m.health)}%)`);
            });

            // Clean obsolete temp/vib alerts for machines not currently selected
            active = active.filter(a => {
              if (a.id.startsWith('temp-') || a.id.startsWith('vib-')) {
                return a.machineId === curSelectedId;
              }
              return true;
            });

            // Sensor rules for current telemetry
            evaluateAlert(newData.temp > 85, `temp-${curSelectedId}`, curSelectedId, 'critical', `Bearing temperature exceeded 85°C (${newData.temp}°C)`);
            evaluateAlert(newData.vib > 6.0, `vib-${curSelectedId}`, curSelectedId, 'warning', `High vibration levels detected (${newData.vib} mm/s)`);

            return active;
          });

          // Generate dynamic AI Insights
          setAiInsights(() => {
            let activeInsights = [];
            const selectedMachineObj = updatedMachines.find(m => m.id === curSelectedId);
            
            if (newData.vib > 4.5) activeInsights.push("Anomaly detected in vibration pattern");
            if (newData.temp > 80) {
              activeInsights.push("Temperature exceeding safe threshold");
              activeInsights.push("Recommended: Inspect bearings");
            }
            if (selectedMachineObj && selectedMachineObj.health < 60) {
              activeInsights.push(`Failure likely within ${selectedMachineObj.rul} hours`);
            }
            if (activeInsights.length === 0) {
              activeInsights = ["All parameters nominal", "Continuous telemetry analysis active"];
            }
            return activeInsights;
          });

          return [...prevHist, newData].slice(-30);
        });

        return updatedMachines;
      });

    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] font-sans flex flex-col">
      {/* Top Header */}
      <header className="h-16 bg-[#ffffff] border-b border-[#e5e7eb] px-6 lg:px-8 flex flex-shrink-0 items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-black tracking-tight text-[#111827] uppercase">
            Prognosti<span className="text-[#3b82f6]">X</span>
          </h1>
          <div className="h-4 w-px bg-[#e5e7eb] mx-2 hidden sm:block" />
          <span className="text-xs font-semibold text-[#6b7280] italic hidden sm:block">
            Predict. Prevent. Perform.
          </span>
          <div className="h-4 w-px bg-[#e5e7eb] mx-2" />
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#10b981] shadow-sm" />
            <span className="text-[11px] font-semibold text-[#6b7280] uppercase tracking-wider">
              System Active
            </span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <button 
            onClick={toggleDemo}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-bold text-xs uppercase tracking-widest transition-all border ${
              isDemoMode 
              ? 'bg-[#ef4444] text-white border-[#dc2626] shadow-md animate-pulse' 
              : 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100 hover:shadow-sm'
            }`}
          >
            {isDemoMode ? <StopCircle size={14} /> : <PlayCircle size={14} />}
            {isDemoMode ? 'Stop Demo' : 'Start Demo'}
          </button>
          <div className="relative">
            <Bell size={20} className="text-[#6b7280]" />
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#ef4444] text-[#ffffff] text-[10px] flex items-center justify-center rounded-full font-bold border-2 border-[#ffffff]">
              {alerts.length}
            </span>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
        <div className="max-w-[1600px] mx-auto space-y-6">
          
          {/* Overview Grid */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-black text-[#111827] tracking-tight">Fleet Overview</h2>
              <span className="text-xs font-bold text-[#6b7280] uppercase tracking-widest bg-white border border-[#e5e7eb] px-3 py-1 rounded-full shadow-sm">4 of 4 Assets Monitored</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {machines.map(m => (
                <div 
                  key={m.id}
                  onClick={() => setSelectedId(m.id)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer bg-[#ffffff] relative
                    ${selectedId === m.id 
                      ? 'border-[#3b82f6] shadow-[0_4px_20px_rgba(59,130,246,0.12)] ring-1 ring-[#3b82f6]' 
                      : 'border-[#e5e7eb] shadow-sm hover:shadow-md hover:border-[#d1d5db]'
                    }`}
                >
                  {selectedId === m.id && (
                    <div className="absolute top-0 left-0 w-full h-1 bg-[#3b82f6] rounded-t-2xl" />
                  )}
                  <div className="flex justify-between items-start mb-5">
                    <div>
                      <h3 className="font-bold text-[#111827] mb-1">{m.name}</h3>
                      <p className="text-[11px] font-mono text-[#6b7280] bg-gray-50 border border-gray-100 px-1.5 py-0.5 rounded inline-block">{m.id}</p>
                    </div>
                    <StatusBadge status={m.status} />
                  </div>
                  <div className="flex justify-between items-end mb-4">
                    <div>
                      <div className="text-3xl font-black text-[#111827] leading-none tracking-tighter">
                        {Math.round(m.health)}<span className="text-sm text-[#6b7280] ml-1 opacity-60">%</span>
                      </div>
                      <p className="text-[10px] text-[#6b7280] uppercase mt-1.5 font-bold tracking-widest">Health</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-black font-mono text-[#111827] leading-none tracking-tight">
                        {m.rul}h
                      </div>
                      <p className="text-[10px] text-[#6b7280] uppercase mt-1.5 font-bold tracking-widest">RUL</p>
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-[#f3f4f6] h-2 rounded-full overflow-hidden">
                    <div 
                        className={`h-full transition-all duration-1000 ${
                          m.health > 80 ? 'bg-[#10b981]' : m.health > 50 ? 'bg-[#f59e0b]' : 'bg-[#ef4444]'
                        }`}
                        style={{ width: `${m.health}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Machine Detail Panel */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Middle: Left 2 columns - Sensors */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#ffffff] border border-[#e5e7eb] rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <h2 className="text-2xl font-black text-[#111827] flex items-center gap-2 tracking-tight">
                       {selectedMachine.name} Detail
                    </h2>
                    <p className="text-sm font-medium text-[#6b7280] mt-1.5 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#3b82f6] animate-pulse"></span>
                      Real-time Telemetry & Diagnostics
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-[#6b7280] uppercase font-bold tracking-widest mb-1.5">Failure Risk</p>
                    <div className="bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-lg inline-block transition-colors">
                      <p className={`text-2xl font-black font-mono leading-none tracking-tight transition-colors ${selectedMachine.prob > 40 ? 'text-[#ef4444]' : 'text-[#10b981]'}`}>
                        {Math.round(selectedMachine.prob)}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* 4 sensor charts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <SensorChart title="Vibration" data={history} dataKey="vib" color="#3b82f6" icon={Activity} unit="mm/s" />
                  <SensorChart title="Temperature" data={history} dataKey="temp" color="#f59e0b" icon={Thermometer} unit="°C" />
                  <SensorChart title="Acoustic" data={history} dataKey="sound" color="#10b981" icon={Volume2} unit="dB" />
                  <SensorChart title="Current" data={history} dataKey="cur" color="#8b5cf6" icon={Zap} unit="A" />
                </div>
              </div>
            </div>

            {/* Right column - Alerts & AI prediction */}
            <div className="space-y-6">
              {/* AI Panel */}
              <div className="bg-[#ffffff] border border-[#e5e7eb] rounded-2xl p-6 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                <div className="absolute top-0 right-0 p-4 opacity-[0.03] transition-transform duration-700 ease-in-out group-hover:scale-125 group-hover:rotate-12">
                  <Cpu size={140} className="text-[#3b82f6] -mt-10 -mr-10" />
                </div>
                <div className="flex items-center gap-2.5 mb-8">
                  <div className="p-1.5 bg-blue-50 text-[#3b82f6] rounded border border-blue-100 shadow-sm"><Zap size={16} /></div>
                  <h3 className="font-bold text-sm text-[#111827] uppercase tracking-widest">AI Prognostics</h3>
                </div>
                <div className="space-y-6 relative z-10">
                  <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-xl">
                    <p className="text-[10px] font-bold text-[#3b82f6] uppercase tracking-widest mb-2">Live Analysis</p>
                    <p className="text-[13px] font-bold text-[#111827] min-h-[38px] flex items-start">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] animate-pulse mt-1.5 mr-2.5 flex-shrink-0"></span>
                      <span className="leading-snug">{aiInsights[insightIndex % aiInsights.length] || "Analyzing..."}</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">Estimated Failure In</p>
                    <p className="text-5xl font-black text-[#111827] tracking-tighter transition-all">{selectedMachine.rul} <span className="text-2xl font-bold text-[#6b7280] tracking-tight">Hours</span></p>
                  </div>
                  <div className="mt-4 relative">
                    <button 
                      onClick={handleExecuteWorkOrder}
                      disabled={isExecuting || showSuccess}
                      className="w-full py-3.5 bg-[#111827] text-white rounded-xl font-bold text-[13px] uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-black/10 active:scale-[0.98] disabled:opacity-80 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isExecuting ? (
                        <>
                          <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                          Processing...
                        </>
                      ) : showSuccess ? (
                        'System Recovered'
                      ) : (
                        'Execute Work Order'
                      )}
                    </button>
                    {showSuccess && (
                      <div className="absolute top-16 left-0 w-full animate-pulse transition-opacity">
                        <div className="bg-[#ecfdf5] border border-[#10b981]/20 text-[#10b981] text-[10px] font-bold text-center py-2 px-3 rounded-lg uppercase tracking-widest shadow-sm">
                          Maintenance Completed — System Stabilized
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Alerts Panel */}
              <div className="bg-[#ffffff] border border-[#e5e7eb] rounded-2xl flex flex-col h-[340px] shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-[#e5e7eb] flex justify-between items-center bg-[#f9fafb]">
                  <h3 className="font-bold text-sm text-[#111827] uppercase tracking-widest flex items-center gap-2">
                    Active Alerts
                  </h3>
                  <span className="bg-[#ef4444] text-[#ffffff] text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-widest animate-pulse flex items-center gap-1.5 shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-white opacity-80 inline-block"></span>
                    Live
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
                  {alerts.map(alert => (
                    <div key={alert.id} className={`p-4 rounded-xl border flex gap-3.5 transition-shadow hover:shadow-sm ${
                      alert.type === 'critical' ? 'bg-[#fef2f2] border-[#fecaca]' : 'bg-[#fffbeb] border-[#fde68a]'
                    }`}>
                      <div className={`mt-0.5 p-1.5 rounded-lg bg-white shadow-sm border ${alert.type === 'critical' ? 'text-[#ef4444] border-[#fca5a5]' : 'text-[#f59e0b] border-[#fcd34d]'}`}>
                        <AlertTriangle size={14} strokeWidth={3} /> 
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-[#111827] leading-snug mb-2.5">{alert.msg}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-[#111827] bg-[#ffffff] px-2 py-0.5 rounded shadow-sm border border-[#e5e7eb]">{alert.machineId}</span>
                          <span className="text-[11px] font-medium text-[#6b7280]">{alert.time}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
