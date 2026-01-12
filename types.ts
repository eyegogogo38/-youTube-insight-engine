
export interface YouTubeVideo {
  id: string;
  title: string;
  thumbnail: string;
  description: string;
  channelId: string;
  channelTitle: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  subscriberCount: number;
  efficiencyScore: number; // viewCount / subscriberCount
  duration: string; // ISO 8601 duration
  isShorts: boolean;
}

export interface AnalysisResult {
  summary: string;
  sentiment: string; // Audience sentiment overview
  hotKeywords: string[]; // 5 recommended keywords
  audienceFeedback: string; // Summary of what they frequently mentioned
}

export interface ScriptOutline {
  keyword: string;
  outline: string; // Markdown formatted TOC
}

export interface SearchState {
  keyword: string;
  results: YouTubeVideo[];
  loading: boolean;
  error: string | null;
  filters: {
    type: 'all' | 'shorts' | 'long';
    minEfficiency: number;
  };
}
