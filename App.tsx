
import React, { useState, useEffect } from 'react';
// Added missing Loader2 icon to imports
import { Search, Youtube, Sparkles, Filter, Info, Github, Key, AlertTriangle, CheckCircle, Settings, X, ExternalLink, SlidersHorizontal, Layers, Loader2 } from 'lucide-react';
import { YouTubeVideo, AnalysisResult, SearchState } from './types';
import { searchVideos, getVideoComments } from './services/youtubeService';
import { analyzeVideoContent } from './services/geminiService';
import VideoCard from './components/VideoCard';
import AnalysisPanel from './components/AnalysisPanel';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  interface Window {
    aistudio?: AIStudio;
  }
}

const App: React.FC = () => {
  const [search, setSearch] = useState<SearchState>({
    keyword: '',
    results: [],
    loading: false,
    error: null,
    filters: {
      type: 'all',
      minEfficiency: 2.0
    }
  });

  const [analyzingVideoId, setAnalyzingVideoId] = useState<string | null>(null);
  const [activeAnalysis, setActiveAnalysis] = useState<{ video: YouTubeVideo; analysis: AnalysisResult } | null>(null);
  const [isGeminiKeySelected, setIsGeminiKeySelected] = useState<boolean>(false);
  const [youtubeApiKey, setYoutubeApiKey] = useState<string>('');
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  useEffect(() => {
    const checkKeys = async () => {
      if (window.aistudio) {
        const hasGemini = await window.aistudio.hasSelectedApiKey();
        setIsGeminiKeySelected(hasGemini);
      }
      const storedYoutubeKey = localStorage.getItem('youtube_api_key');
      if (storedYoutubeKey) setYoutubeApiKey(storedYoutubeKey);
    };
    checkKeys();
  }, []);

  const handleOpenGeminiSelector = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      setIsGeminiKeySelected(true);
    }
  };

  const saveYoutubeKey = (key: string) => {
    setYoutubeApiKey(key);
    localStorage.setItem('youtube_api_key', key);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.keyword.trim()) return;

    if (!youtubeApiKey && !process.env.API_KEY) {
      setIsSettingsOpen(true);
      setSearch(prev => ({ ...prev, error: "YouTube API 키를 먼저 설정해 주세요." }));
      return;
    }

    setSearch(prev => ({ ...prev, loading: true, error: null }));
    try {
      const results = await searchVideos(search.keyword, search.filters.type, search.filters.minEfficiency);
      setSearch(prev => ({ ...prev, results, loading: false }));
    } catch (err: any) {
      setSearch(prev => ({ 
        ...prev, 
        loading: false, 
        error: err.message || "데이터를 가져오는데 실패했습니다." 
      }));
    }
  };

  const handleAnalyze = async (video: YouTubeVideo) => {
    if (!isGeminiKeySelected) {
      handleOpenGeminiSelector();
      return;
    }

    setAnalyzingVideoId(video.id);
    try {
      const comments = await getVideoComments(video.id);
      const analysis = await analyzeVideoContent(video.title, comments, video.efficiencyScore);
      setActiveAnalysis({ video, analysis });
    } catch (err: any) {
      alert(`분석 중 오류 발생: ${err.message}`);
    } finally {
      setAnalyzingVideoId(null);
    }
  };

  const updateFilter = (key: keyof SearchState['filters'], value: any) => {
    setSearch(prev => ({
      ...prev,
      filters: { ...prev.filters, [key]: value }
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200">
      {/* Navigation */}
      <nav className="border-b border-slate-800 bg-slate-900/50 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center text-white font-bold italic shadow-lg shadow-blue-900/40">
              Y
            </div>
            <span className="font-bold text-lg hidden sm:block tracking-tight">YouTube <span className="text-blue-500 font-light">Insight Engine</span></span>
          </div>
          
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all border border-transparent hover:border-slate-700">
              <Settings size={20} />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero & Search Header */}
      <header className="py-20 px-4 border-b border-slate-800 bg-gradient-to-b from-slate-900/50 via-slate-950 to-transparent relative">
        <div className="max-w-4xl mx-auto text-center space-y-10 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest shadow-inner">
            <Sparkles size={12} className="animate-pulse" />
            Viral Intelligence discovery v2.0
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-none">
            시장을 이기는 <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400">데이터 기획</span>
          </h1>
          
          <div className="space-y-6">
            <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto group">
              <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                <Search className="text-slate-500 group-focus-within:text-blue-400 transition-colors" size={24} />
              </div>
              <input
                type="text"
                className="w-full pl-16 pr-40 py-6 bg-slate-900/80 border border-slate-700 rounded-3xl text-lg text-white placeholder-slate-500 focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 outline-none shadow-2xl transition-all"
                placeholder="관심 있는 키워드나 주제를 입력하세요..."
                value={search.keyword}
                onChange={(e) => setSearch(prev => ({ ...prev, keyword: e.target.value }))}
              />
              <button
                type="submit"
                disabled={search.loading}
                className="absolute right-2.5 top-2.5 bottom-2.5 px-10 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white rounded-2xl font-black transition-all shadow-lg shadow-blue-900/20 flex items-center gap-2"
              >
                {search.loading ? <Loader2 className="animate-spin" size={20} /> : '데이터 발굴'}
              </button>
            </form>

            {/* Filter Controls */}
            <div className="max-w-2xl mx-auto p-4 bg-slate-900/40 border border-slate-800/60 rounded-2xl flex flex-wrap items-center justify-between gap-6 px-8 backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                  <Layers size={14} /> 형식
                </div>
                <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                  {['all', 'shorts', 'long'].map(t => (
                    <button
                      key={t}
                      onClick={() => updateFilter('type', t as any)}
                      className={`px-4 py-1.5 rounded-md text-[10px] font-black uppercase transition-all ${
                        search.filters.type === t ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {t === 'all' ? '전체' : t === 'shorts' ? '숏폼' : '롱폼'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 flex-grow max-w-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap">
                  <SlidersHorizontal size={14} /> 바이럴 효율
                </div>
                <input 
                  type="range" 
                  min="0" max="20" step="0.5"
                  value={search.filters.minEfficiency}
                  onChange={(e) => updateFilter('minEfficiency', parseFloat(e.target.value))}
                  className="flex-grow h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <span className="text-xs font-black text-blue-400 w-12 text-right">x{search.filters.minEfficiency}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 py-16">
        {search.error && (
          <div className="mb-10 p-5 bg-red-500/5 border border-red-500/20 text-red-400 rounded-2xl text-center flex items-center justify-center gap-3">
            <AlertTriangle size={20} />
            <span className="font-bold">{search.error}</span>
          </div>
        )}

        {search.results.length > 0 ? (
          <div className="space-y-12">
            <div className="flex items-end justify-between border-b border-slate-800 pb-6">
              <div>
                <h2 className="text-3xl font-black text-white tracking-tight">발굴된 아웃라이어</h2>
                <p className="text-slate-500 text-sm mt-2">구독자 규모 대비 조회수가 폭발한 고효율 영상들입니다.</p>
              </div>
              <div className="text-xs text-slate-400 font-medium">
                검색 결과: <strong className="text-white">{search.results.length}</strong>개
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
              {search.results.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  onAnalyze={handleAnalyze}
                  isAnalyzing={analyzingVideoId === video.id}
                />
              ))}
            </div>
          </div>
        ) : !search.loading && (
          <div className="text-center py-40 space-y-8 max-w-sm mx-auto opacity-50">
            <div className="mx-auto w-24 h-24 bg-slate-900 rounded-3xl flex items-center justify-center text-slate-700 border border-slate-800 shadow-inner">
              <Youtube size={48} />
            </div>
            <p className="text-slate-500 leading-relaxed font-medium">키워드를 입력하고 검색 필터를 설정하여 당신의 성공 가능성을 데이터로 확인하세요.</p>
          </div>
        )}

        {search.loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse bg-slate-900/40 rounded-3xl aspect-[3/4] border border-slate-800/50" />
            ))}
          </div>
        )}
      </main>

      {/* Settings Modal (Same as before) */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-bold flex items-center gap-2"><Settings size={20} className="text-blue-400" /> API 설정</h3>
              <button onClick={() => setIsSettingsOpen(false)} className="p-2 hover:bg-slate-800 rounded-full text-slate-500"><X size={20} /></button>
            </div>
            <div className="p-8 space-y-8">
              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-300 flex items-center gap-2"><Youtube size={16} className="text-red-500" /> YouTube API Key</label>
                <input type="password" value={youtubeApiKey} onChange={(e) => saveYoutubeKey(e.target.value)} placeholder="AIZA..." className="w-full px-4 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-sm outline-none focus:border-blue-500 transition-all font-mono" />
              </div>
              <div className="space-y-4 pt-4 border-t border-slate-800">
                <label className="text-sm font-bold text-slate-300 flex items-center gap-2"><Sparkles size={16} className="text-blue-500" /> Gemini API Connection</label>
                {isGeminiKeySelected ? (
                  <div className="p-5 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-3"><CheckCircle className="text-emerald-500" size={20} /><span className="text-sm font-bold text-emerald-400">연결됨</span></div>
                    <button onClick={handleOpenGeminiSelector} className="text-[10px] text-slate-500 underline">변경</button>
                  </div>
                ) : (
                  <button onClick={handleOpenGeminiSelector} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black transition-all">Gemini 연결하기</button>
                )}
              </div>
            </div>
            <div className="p-6 bg-slate-950/50 flex justify-end">
              <button onClick={() => setIsSettingsOpen(false)} className="px-10 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black transition-all">설정 완료</button>
            </div>
          </div>
        </div>
      )}

      {activeAnalysis && (
        <AnalysisPanel
          video={activeAnalysis.video}
          analysis={activeAnalysis.analysis}
          onClose={() => setActiveAnalysis(null)}
        />
      )}
    </div>
  );
};

export default App;
