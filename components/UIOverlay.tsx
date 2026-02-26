import React from 'react';
import { GameState } from '../types';
import { RefreshCcw, CheckCircle, RotateCcw } from 'lucide-react';

interface UIOverlayProps {
  gameState: GameState;
  onStart: () => void;
  onCheck: () => void;
  onReset: () => void;
  onRevive: () => void;
  onCleanWater: () => void;
  waterTextVisible: boolean;
  waterSpilled: boolean;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ 
  gameState, 
  onStart, 
  onCheck, 
  onReset,
  onRevive,
  onCleanWater,
  waterTextVisible,
  waterSpilled
}) => {

  if (gameState === GameState.START) {
    return (
      <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 text-white animate-in fade-in duration-700">
        <h1 className="text-6xl font-light mb-8 tracking-widest text-amber-50">完美空盒</h1>
        <p className="text-xl text-gray-400 mb-12 italic">The Perfect Empty Box</p>
        <button 
          onClick={onStart}
          className="px-8 py-3 border border-amber-100/30 hover:bg-amber-100/10 hover:border-amber-100 transition-all text-amber-50 tracking-widest rounded-sm"
        >
          开始游戏
        </button>
      </div>
    );
  }

  if (gameState === GameState.FAILED) {
    return (
      <div 
        className="absolute inset-0 z-50 flex flex-col items-center pt-32 bg-red-900/10 backdrop-blur-sm cursor-pointer"
        onClick={onRevive}
      >
        <div className="bg-black/60 p-8 rounded-lg text-center border border-red-800/50 shadow-2xl transform transition-all scale-100">
          <h2 className="text-4xl text-red-100 mb-4 font-bold">失败</h2>
          <p className="text-lg text-red-200 mb-2">高呼三遍尤里卡</p>
          <p className="text-sm text-red-300/60">即可复活重新玩</p>
          <p className="mt-6 text-xs text-gray-400 uppercase tracking-widest">[点击屏幕任意位置恢复]</p>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-40 pointer-events-none">
      {/* Clean Water Button - Top Right */}
      {waterSpilled && (
        <div className="absolute top-8 right-8 pointer-events-auto">
          <button 
            onClick={onCleanWater}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600/80 hover:bg-blue-500 text-white rounded-full border border-blue-400 shadow-lg transition-all animate-in slide-in-from-top-4 duration-300 active:scale-95"
          >
            <RefreshCcw size={18} className="animate-spin-slow" />
            <span className="text-sm font-medium">清理积水</span>
          </button>
        </div>
      )}

      {/* Water Interaction Text */}
      {waterTextVisible && (
        <div className="absolute inset-0 flex items-center justify-center">
             <div className="bg-black/50 px-6 py-4 rounded text-white text-xl animate-bounce backdrop-blur-md border border-blue-500/30">
                用手挪走吗？
             </div>
        </div>
      )}

      {/* Controls - Pointer events allowed on buttons */}
      <div className="absolute bottom-8 right-8 flex gap-4 pointer-events-auto">
        
        <button 
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 bg-gray-800/80 hover:bg-gray-700 text-gray-300 rounded border border-gray-600 transition-colors"
          title="回到最初"
        >
          <RotateCcw size={18} />
          <span className="text-sm">重置</span>
        </button>

        <button 
          onClick={onCheck}
          className="flex items-center gap-2 px-6 py-3 bg-amber-900/80 hover:bg-amber-800 text-amber-100 rounded border border-amber-700 shadow-lg transition-transform active:scale-95"
          title="检查"
        >
          <CheckCircle size={20} />
          <span className="tracking-widest font-medium">检查</span>
        </button>
      </div>
    </div>
  );
};

export default UIOverlay;