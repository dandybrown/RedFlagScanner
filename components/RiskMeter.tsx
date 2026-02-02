import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Label } from 'recharts';

interface RiskMeterProps {
  score: number;
}

const RiskMeter: React.FC<RiskMeterProps> = ({ score }) => {
  // Score is 0-100 (100 is bad).
  // We want to visualize 0 (Safe) to 100 (Risk).
  
  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 100 - score },
  ];

  let color = '#22c55e'; // Green
  if (score > 40) color = '#eab308'; // Yellow
  if (score > 75) color = '#ef4444'; // Red

  const remainingColor = '#334155'; // Dark Slate

  return (
    <div className="w-full h-48 relative flex justify-center items-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            startAngle={180}
            endAngle={0}
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
            stroke="none"
          >
            <Cell key="score" fill={color} cornerRadius={10} />
            <Cell key="remaining" fill={remainingColor} cornerRadius={10} />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute top-[60%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
        <div className="text-4xl font-bold" style={{ color }}>{score}</div>
        <div className="text-xs text-slate-400 uppercase tracking-wider">Уровень риска</div>
      </div>
    </div>
  );
};

export default RiskMeter;