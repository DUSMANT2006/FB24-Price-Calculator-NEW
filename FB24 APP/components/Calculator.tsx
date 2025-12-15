import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calculator as CalcIcon, 
  AlertCircle, 
  CheckCircle2, 
  TrendingUp, 
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import { MRP_MARKUP_PERCENTAGE, DEFAULT_COUPON_PERCENTAGE, MAX_COUPON_PERCENTAGE } from '../constants';
import { CalculationResult, PriceInputState } from '../types';
import { PriceInput } from './PriceInput';
import { getPricingAnalysis } from '../services/geminiService';

export const Calculator: React.FC = () => {
  const [inputs, setInputs] = useState<PriceInputState>({
    buyingPrice: '',
    desiredProfit: '',
    couponPercentage: DEFAULT_COUPON_PERCENTAGE
  });

  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Memoized calculation to ensure real-time updates
  const results: CalculationResult | null = useMemo(() => {
    const bp = typeof inputs.buyingPrice === 'number' ? inputs.buyingPrice : 0;
    const profit = typeof inputs.desiredProfit === 'number' ? inputs.desiredProfit : 0;
    const couponPct = typeof inputs.couponPercentage === 'number' ? inputs.couponPercentage : 0;
    
    if (bp <= 0 || profit <= 0) return null;

    const sellingPrice = bp + profit;
    const mrp = sellingPrice * (1 + MRP_MARKUP_PERCENTAGE / 100);
    
    const discountAmount = sellingPrice * (couponPct / 100);
    const finalCustomerPrice = sellingPrice - discountAmount;
    const finalProfit = finalCustomerPrice - bp;
    
    return {
      sellingPrice,
      mrp,
      couponPercentage: couponPct,
      discountAmount,
      finalCustomerPrice,
      finalProfit,
      isLoss: finalProfit < 0,
      isProfitReduced: finalProfit < profit && finalProfit >= 0
    };
  }, [inputs]);

  // Reset AI insight when critical inputs change
  useEffect(() => {
    setAiInsight(null);
  }, [inputs.buyingPrice, inputs.desiredProfit, inputs.couponPercentage]);

  const handleFetchAiInsight = async () => {
    if (!results) return;
    setLoadingAi(true);
    const insight = await getPricingAnalysis(inputs, results);
    setAiInsight(insight);
    setLoadingAi(false);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center space-x-3 mb-6">
        <div className="bg-indigo-600 p-2.5 rounded-xl shadow-lg shadow-indigo-200">
          <CalcIcon className="text-white w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">FB24 Price Calculator</h1>
          <p className="text-sm text-gray-500">Calculate Price, MRP, and Profit (Loss Protected)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Input Section */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <span className="w-1 h-5 bg-indigo-500 rounded-full block"></span>
              Product Pricing
            </h2>
            
            <PriceInput
              label="Buying Price (Cost)"
              value={inputs.buyingPrice}
              onChange={(val) => setInputs(prev => ({ ...prev, buyingPrice: val }))}
              placeholder="e.g. 500"
              min={1}
            />

            <PriceInput
              label="Desired Profit (Base)"
              value={inputs.desiredProfit}
              onChange={(val) => setInputs(prev => ({ ...prev, desiredProfit: val }))}
              placeholder="e.g. 200"
              min={1}
              helperText="Profit before discount"
            />
            
            <div className="border-t border-gray-100 pt-4 mt-2">
              <h3 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="w-1 h-5 bg-pink-500 rounded-full block"></span>
                Discount
              </h3>
              
              <div className="space-y-4">
                 <PriceInput
                  label="Coupon Discount (%)"
                  value={inputs.couponPercentage}
                  onChange={(val) => setInputs(prev => ({ ...prev, couponPercentage: val }))}
                  placeholder="20"
                  min={0}
                  max={MAX_COUPON_PERCENTAGE}
                  variant="percentage"
                  helperText={`Allowed: 0% - ${MAX_COUPON_PERCENTAGE}%`}
                  error={(typeof inputs.couponPercentage === 'number' && (inputs.couponPercentage < 0 || inputs.couponPercentage > MAX_COUPON_PERCENTAGE))}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="md:col-span-7 space-y-6">
          {/* Main Result Card */}
          <div className={`
            rounded-2xl shadow-sm border p-6 transition-all duration-300 relative overflow-hidden
            ${!results 
              ? 'bg-gray-50 border-gray-200 opacity-70' 
              : results.isLoss 
                ? 'bg-white border-red-200 shadow-red-50' 
                : results.isProfitReduced
                  ? 'bg-white border-orange-200 shadow-orange-50'
                  : 'bg-white border-green-200 shadow-green-50'
            }
          `}>
            {/* Status Banner */}
            {results && (
              <div className={`
                absolute top-0 left-0 right-0 h-1.5
                ${results.isLoss ? 'bg-red-500' : results.isProfitReduced ? 'bg-orange-400' : 'bg-green-500'}
              `} />
            )}

            <div className="flex justify-between items-start mb-6">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                Calculation Result
              </h2>
              {results && (
                 <div className={`
                   px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border
                   ${results.isLoss 
                     ? 'bg-red-50 text-red-700 border-red-100' 
                     : results.isProfitReduced
                       ? 'bg-orange-50 text-orange-700 border-orange-100'
                       : 'bg-green-50 text-green-700 border-green-100'
                   }
                 `}>
                   {results.isLoss ? <AlertCircle size={14} /> : results.isProfitReduced ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
                   {results.isLoss ? 'LOSS DETECTED' : results.isProfitReduced ? 'PROFIT REDUCED' : 'PROFIT PROTECTED'}
                 </div>
              )}
            </div>

            {!results ? (
              <div className="h-60 flex flex-col items-center justify-center text-gray-400 text-sm italic border-2 border-dashed border-gray-200 rounded-xl">
                <CalcIcon className="w-8 h-8 mb-2 opacity-50" />
                Enter price details to calculate
              </div>
            ) : (
              <div className="space-y-6">
                {/* Top Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <p className="text-xs text-gray-500 uppercase font-medium mb-1">Selling Price</p>
                    <p className="text-lg font-semibold text-gray-900">₹{results.sellingPrice.toFixed(2)}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <p className="text-xs text-gray-500 uppercase font-medium mb-1">MRP (Display)</p>
                    <p className="text-lg font-medium text-gray-500 line-through decoration-gray-400">₹{results.mrp.toFixed(2)}</p>
                  </div>
                </div>

                {/* Discount Breakdown */}
                <div className="space-y-2 text-sm border-t border-b border-gray-100 py-4">
                  <div className="flex justify-between items-center">
                     <span className="text-gray-600">Coupon Discount ({results.couponPercentage}%)</span>
                     <span className="text-red-500 font-medium">- ₹{results.discountAmount.toFixed(2)}</span>
                  </div>
                </div>

                {/* Highlighted Results */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {/* Customer Pay */}
                   <div className="bg-gray-900 rounded-xl p-4 text-white">
                      <p className="text-xs text-gray-400 uppercase font-bold mb-1">Final Customer Price</p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-bold">₹{results.finalCustomerPrice.toFixed(2)}</span>
                      </div>
                   </div>

                   {/* Seller Profit */}
                   <div className={`rounded-xl p-4 border flex flex-col justify-center ${
                      results.isLoss 
                        ? 'bg-red-50 border-red-200 text-red-900' 
                        : 'bg-indigo-50 border-indigo-200 text-indigo-900'
                   }`}>
                      <p className="text-xs opacity-70 uppercase font-bold mb-1 flex items-center gap-1">
                        <TrendingUp size={12} />
                        Final Profit (Seller)
                      </p>
                      <span className="text-2xl font-bold">₹{results.finalProfit.toFixed(2)}</span>
                   </div>
                </div>

                {/* Warning / Success Messages */}
                {results.isLoss ? (
                   <p className="text-xs text-red-600 font-medium text-center bg-red-100 p-2.5 rounded-lg border border-red-200">
                     ❌ Invalid profit amount. Please increase profit.
                   </p>
                ) : (
                   <p className="text-xs text-green-700 font-medium text-center bg-green-100 p-2.5 rounded-lg border border-green-200">
                     ✅ Profit protected. No loss applied.
                   </p>
                )}
              </div>
            )}
          </div>

          {/* AI Insights Button */}
          {results && !results.isLoss && (
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-5 rounded-2xl border border-indigo-100">
               <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 mb-2">
                     <Sparkles className="text-indigo-600 w-5 h-5" />
                     <h3 className="font-semibold text-indigo-900">AI Pricing Insight</h3>
                  </div>
                  {!aiInsight && !loadingAi && (
                    <button 
                      onClick={handleFetchAiInsight}
                      className="text-xs bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-lg transition-colors font-medium shadow-sm"
                    >
                      Analyze Price
                    </button>
                  )}
               </div>
               
               {loadingAi && (
                 <div className="flex items-center gap-2 text-sm text-indigo-600 animate-pulse mt-2">
                   <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"></div>
                   <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-75"></div>
                   <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-150"></div>
                   Analyzing...
                 </div>
               )}

               {aiInsight && (
                 <div className="mt-2 text-sm text-indigo-800 leading-relaxed bg-white/60 p-3 rounded-lg border border-indigo-100/50">
                   {aiInsight}
                 </div>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};