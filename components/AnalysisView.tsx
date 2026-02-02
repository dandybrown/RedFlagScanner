import React from 'react';
import { AnalysisResult } from '../types';
import RiskMeter from './RiskMeter';
import { AlertIcon, CheckIcon, ShieldIcon } from './Icons';

interface AnalysisViewProps {
  result: AnalysisResult;
  onReset: () => void;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ result, onReset }) => {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in">
      
      {/* Header Result Card */}
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl flex flex-col md:flex-row gap-8 items-center">
        <div className="w-full md:w-1/3">
          <RiskMeter score={result.riskScore} />
        </div>
        <div className="w-full md:w-2/3 space-y-4">
          <div>
            <h2 className="text-sm uppercase text-slate-400 font-semibold tracking-wider mb-1">Вердикт системы</h2>
            <h1 className={`text-3xl font-bold ${result.riskScore > 75 ? 'text-red-400' : result.riskScore > 40 ? 'text-yellow-400' : 'text-green-400'}`}>
              {result.verdict}
            </h1>
          </div>
          <p className="text-slate-300 leading-relaxed">
            {result.summary}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Red Flags */}
        <div className="bg-slate-800/50 rounded-xl p-6 border border-red-900/30">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-red-900/50 rounded-lg text-red-400">
              <AlertIcon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold text-slate-100">Red Flags</h3>
          </div>
          {result.redFlags.length > 0 ? (
            <ul className="space-y-3">
              {result.redFlags.map((flag, idx) => (
                <li key={idx} className="flex items-start gap-3 text-red-200/90 text-sm">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                  {flag}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500 italic">Критических проблем не обнаружено.</p>
          )}
        </div>

        {/* Green Flags */}
        <div className="bg-slate-800/50 rounded-xl p-6 border border-green-900/30">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-900/50 rounded-lg text-green-400">
              <CheckIcon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold text-slate-100">Green Flags</h3>
          </div>
          {result.greenFlags.length > 0 ? (
            <ul className="space-y-3">
              {result.greenFlags.map((flag, idx) => (
                <li key={idx} className="flex items-start gap-3 text-green-200/90 text-sm">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                  {flag}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500 italic">Явных позитивных сигналов не выделено.</p>
          )}
        </div>

      </div>

      {/* Advice Section */}
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-indigo-900/50 rounded-lg text-indigo-400">
            <ShieldIcon className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-semibold text-slate-100">Рекомендация эксперта</h3>
        </div>
        <p className="text-slate-300 leading-relaxed">
          {result.advice}
        </p>
      </div>

      <div className="flex justify-center pt-6">
        <button
          onClick={onReset}
          className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors duration-200 flex items-center gap-2"
        >
          Загрузить другую запись
        </button>
      </div>

    </div>
  );
};

export default AnalysisView;