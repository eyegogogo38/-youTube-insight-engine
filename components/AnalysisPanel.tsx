
import React, { useState } from 'react';
import { AnalysisResult, YouTubeVideo } from '../types';
import { generateScriptOutline } from '../services/geminiService';
// Added missing Info icon to imports
import { X, Sparkles, Target, MessageSquare, List, ArrowRight, Loader2, FileText, CheckCircle2, Info } from 'lucide-react';

interface AnalysisPanelProps {
  video: YouTubeVideo;
  analysis: AnalysisResult;
  onClose: () => void;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ video, analysis, onClose }) => {
  const [selectedKeyword, setSelectedKeyword] = useState<string | null>(null);
  const [outline, setOutline] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleKeywordSelect = async (keyword: string) => {
    setSelectedKeyword(keyword);
    setIsGenerating(true);
    setOutline(null);
    try {
      const result = await generateScriptOutline(keyword, video.isShorts, analysis.summary);
      setOutline(result);
    } catch (err) {
      alert("목차 생성에 실패했습니다.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-5xl h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-slate-900/50 sticky top-0 z-10 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600/20 rounded-2xl text-blue-400">
              <Sparkles size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">AI 콘텐츠 전략 분석</h2>
              <p className="text-xs text-slate-500">Video Analysis & Script Ideation</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-12 h-full">
            
            {/* Left: Analysis Insights */}
            <div className="lg:col-span-5 border-r border-slate-800 p-8 space-y-8 bg-slate-900/30">
              <section className="space-y-4">
                <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-wider text-xs">
                  <CheckCircle2 size={16} />
                  성공 요인 분석
                </div>
                <div className="p-5 bg-slate-800/40 rounded-2xl border border-slate-700/50 text-slate-300 text-sm leading-relaxed">
                  {analysis.summary}
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2 text-purple-400 font-bold uppercase tracking-wider text-xs">
                  <MessageSquare size={16} />
                  시청자 반응 & 니즈
                </div>
                <div className="space-y-3">
                  <div className="p-4 bg-purple-500/5 border border-purple-500/10 rounded-xl">
                    <p className="text-[10px] text-purple-400 font-bold mb-1 uppercase">전반적 감정</p>
                    <p className="text-sm text-slate-300">{analysis.sentiment}</p>
                  </div>
                  <div className="p-4 bg-slate-800/40 border border-slate-700/50 rounded-xl">
                    <p className="text-[10px] text-slate-400 font-bold mb-1 uppercase">핵심 피드백</p>
                    <p className="text-sm text-slate-300">{analysis.audienceFeedback}</p>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-wider text-xs">
                  <Target size={16} />
                  추천 키워드 (하나를 선택하세요)
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.hotKeywords.map((kw, i) => (
                    <button
                      key={i}
                      onClick={() => handleKeywordSelect(kw)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 border ${
                        selectedKeyword === kw 
                        ? 'bg-amber-500 text-white border-amber-400 shadow-lg shadow-amber-500/20' 
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-amber-500/50 hover:text-amber-400'
                      }`}
                    >
                      {kw}
                      <ArrowRight size={14} className={selectedKeyword === kw ? 'opacity-100' : 'opacity-30'} />
                    </button>
                  ))}
                </div>
              </section>
            </div>

            {/* Right: Script Generator */}
            <div className="lg:col-span-7 p-8 bg-slate-950/50 relative">
              {!selectedKeyword ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                  <div className="w-16 h-16 bg-slate-800 rounded-3xl flex items-center justify-center text-slate-600">
                    <FileText size={32} />
                  </div>
                  <div className="max-w-xs">
                    <h4 className="font-bold text-slate-300">대본 목차 생성기</h4>
                    <p className="text-xs text-slate-500 mt-2">왼쪽에서 추천 키워드를 선택하면 AI가 최적화된 영상 목차를 구성해드립니다.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-amber-500/20 rounded-lg text-amber-500">
                        <Target size={20} />
                      </div>
                      <h3 className="text-lg font-bold text-white">"{selectedKeyword}" 대본 가이드</h3>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${video.isShorts ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}>
                      {video.isShorts ? 'Shorts Format' : 'Long-form Video'}
                    </div>
                  </div>

                  <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 min-h-[400px] shadow-inner relative overflow-hidden">
                    {isGenerating ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center space-y-3 bg-slate-900/60 backdrop-blur-sm z-10">
                        <Loader2 size={32} className="text-blue-500 animate-spin" />
                        <p className="text-sm font-medium text-slate-400">AI가 목차를 구성하는 중...</p>
                      </div>
                    ) : outline ? (
                      <div className="prose prose-invert prose-sm max-w-none prose-headings:text-amber-400 prose-strong:text-white prose-p:text-slate-300 prose-li:text-slate-300 whitespace-pre-wrap">
                        {outline}
                      </div>
                    ) : null}
                  </div>

                  <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl flex gap-3 items-start">
                    <Info size={16} className="text-blue-400 mt-0.5" />
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      이 가이드는 분석된 시청자 니즈를 바탕으로 생성되었습니다. 도입부의 후킹(Hooking)과 본문의 정보 전달 밀도를 조절하여 자신만의 스타일로 완성해 보세요.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-800 bg-slate-900/50 flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition-all">
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnalysisPanel;
