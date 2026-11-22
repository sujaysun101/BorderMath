import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, RefreshCw } from 'lucide-react';
import { ExchangeRate } from '../types';
import { api } from '../lib/api';

const DEFAULT_RATES: ExchangeRate[] = [
  { code: 'USD', rate: 1, name: 'US Dollar', symbol: '$' },
  { code: 'EUR', rate: 0.92, name: 'Euro', symbol: '€' },
  { code: 'GBP', rate: 0.78, name: 'British Pound', symbol: '£' },
  { code: 'THB', rate: 34.8, name: 'Thai Baht', symbol: '฿' },
  { code: 'JPY', rate: 152.4, name: 'Japanese Yen', symbol: '¥' },
  { code: 'INR', rate: 84.1, name: 'Indian Rupee', symbol: '₹' },
];

export default function CurrencyConverter() {
  const [rates, setRates] = useState<ExchangeRate[]>(DEFAULT_RATES);
  const [source, setSource] = useState<string>('loading');
  const [amount, setAmount] = useState<number>(100);
  const [fromCurrency, setFromCurrency] = useState<string>('USD');
  const [toCurrency, setToCurrency] = useState<string>('EUR');

  const loadRates = async () => {
    try {
      const res = await api.getFxRates();
      if (res.rates?.length) {
        setRates(res.rates);
        setSource(res.source);
      }
    } catch {
      setSource('fallback');
    }
  };

  useEffect(() => {
    loadRates();
  }, []);

  const fromRate = rates.find((r) => r.code === fromCurrency)?.rate || 1;
  const toRate = rates.find((r) => r.code === toCurrency)?.rate || 1;
  const converted = (amount / fromRate) * toRate;
  const targetSymbol = rates.find((r) => r.code === toCurrency)?.symbol || '';

  return (
    <div className="bg-white border border-[#141414]/10 p-8 rounded-3xl shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
          <ArrowRightLeft size={16} className="text-orange-600" />
          Live FX Converter
        </h3>
        <button
          onClick={loadRates}
          className="text-[10px] font-bold uppercase tracking-wider opacity-40 hover:opacity-80 flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw size={12} /> {source}
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-[10px] font-bold uppercase opacity-40 mb-1 block">Amount</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full bg-gray-50 border border-transparent focus:border-[#141414]/20 rounded-2xl px-4 py-3 outline-none font-serif italic text-lg"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-bold uppercase opacity-40 mb-1 block">From</label>
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="w-full bg-gray-50 rounded-2xl px-4 py-3 outline-none text-xs font-bold"
            >
              {rates.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.code} - {r.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase opacity-40 mb-1 block">To</label>
            <select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className="w-full bg-gray-50 rounded-2xl px-4 py-3 outline-none text-xs font-bold"
            >
              {rates.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.code} - {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-[#141414]/5 flex justify-between items-end">
          <div>
            <p className="text-[10px] font-bold uppercase opacity-40">Converted Amount</p>
            <p className="text-3xl font-serif italic tracking-tight">
              {targetSymbol}
              {converted.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <p className="text-xs font-bold opacity-30 uppercase tracking-widest pb-1">{toCurrency}</p>
        </div>
      </div>
    </div>
  );
}
