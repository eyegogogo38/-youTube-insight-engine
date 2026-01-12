
import React from 'react';
import { YouTubeVideo } from '../types';
import { BarChart2, MessageSquare, ThumbsUp, TrendingUp, Users } from 'lucide-react';

interface VideoCardProps {
  video: YouTubeVideo;
  onAnalyze: (video: YouTubeVideo) => void;
  isAnalyzing: boolean;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, onAnalyze, isAnalyzing }) => {
  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const getEfficiencyColor = (score: number) => {
    if (score > 10) return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    if (score > 5) return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
    return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
  };

  return (
    <div className="group bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden hover:border-blue-500/50 transition-all duration-300 flex flex-col h-full shadow-lg hover:shadow-blue-500/10">
      <div className="relative aspect-video">
        <img 
          src={video.thumbnail} 
          alt={video.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className={`absolute top-2 right-2 px-2 py-1 rounded border text-xs font-bold backdrop-blur-md ${getEfficiencyColor(video.efficiencyScore)}`}>
          <div className="flex items-center gap-1">
            <TrendingUp size={12} />
            x{video.efficiencyScore.toFixed(1)} Reach
          </div>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-sm font-semibold text-slate-100 line-clamp-2 mb-2 group-hover:text-blue-400 transition-colors" title={video.title}>
          {video.title}
        </h3>
        
        <div className="text-xs text-slate-400 mb-4 flex items-center gap-1">
          <Users size={12} />
          {video.channelTitle}
        </div>

        <div className="grid grid-cols-2 gap-3 mt-auto">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Performance</span>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <BarChart2 size={14} className="text-blue-400" />
              {formatNumber(video.viewCount)} Views
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Engagement</span>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <MessageSquare size={14} className="text-purple-400" />
              {formatNumber(video.commentCount)}
            </div>
          </div>
        </div>

        <button
          onClick={() => onAnalyze(video)}
          disabled={isAnalyzing}
          className="mt-4 w-full py-2 px-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20"
        >
          {isAnalyzing ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <TrendingUp size={16} />
              Analyze Content
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default VideoCard;
