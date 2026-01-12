
import { YouTubeVideo } from '../types';

const BASE_URL = 'https://www.googleapis.com/youtube/v3';

const getEffectiveKey = () => {
  const customKey = localStorage.getItem('youtube_api_key');
  return customKey || process.env.API_KEY;
};

// Helper to convert ISO 8601 duration to seconds
const parseDuration = (duration: string): number => {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || '0');
  const minutes = parseInt(match[2] || '0');
  const seconds = parseInt(match[3] || '0');
  return hours * 3600 + minutes * 60 + seconds;
};

export const searchVideos = async (
  query: string, 
  type: 'all' | 'shorts' | 'long' = 'all',
  minEfficiency: number = 0
): Promise<YouTubeVideo[]> => {
  const API_KEY = getEffectiveKey();
  
  if (!API_KEY) {
    throw new Error('YouTube API Key가 설정되지 않았습니다.');
  }

  try {
    // 1. Initial search
    const searchResponse = await fetch(
      `${BASE_URL}/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=25&order=relevance&key=${API_KEY}`
    );
    const searchData = await searchResponse.json();

    if (searchData.error) {
      throw new Error(searchData.error.message);
    }

    if (!searchData.items || searchData.items.length === 0) return [];

    const videoIds = searchData.items.map((item: any) => item.id.videoId).join(',');
    const channelIds = [...new Set(searchData.items.map((item: any) => item.snippet.channelId))].join(',');

    // 2. Fetch video stats AND contentDetails (for duration)
    const videoResponse = await fetch(
      `${BASE_URL}/videos?part=statistics,snippet,contentDetails&id=${videoIds}&key=${API_KEY}`
    );
    const videoData = await videoResponse.json();

    // 3. Fetch channel stats
    const channelResponse = await fetch(
      `${BASE_URL}/channels?part=statistics&id=${channelIds}&key=${API_KEY}`
    );
    const channelData = await channelResponse.json();

    const channelStatsMap = channelData.items.reduce((acc: any, item: any) => {
      acc[item.id] = parseInt(item.statistics.subscriberCount) || 1;
      return acc;
    }, {});

    // 4. Map and filter
    const mappedVideos: YouTubeVideo[] = videoData.items.map((item: any) => {
      const views = parseInt(item.statistics.viewCount) || 0;
      const subs = channelStatsMap[item.snippet.channelId] || 1;
      const efficiency = views / subs;
      const durationSec = parseDuration(item.contentDetails.duration);
      const isShorts = durationSec <= 60;

      return {
        id: item.id,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails.high.url,
        description: item.snippet.description,
        channelId: item.snippet.channelId,
        channelTitle: item.snippet.channelTitle,
        publishedAt: item.snippet.publishedAt,
        viewCount: views,
        likeCount: parseInt(item.statistics.likeCount) || 0,
        commentCount: parseInt(item.statistics.commentCount) || 0,
        subscriberCount: subs,
        efficiencyScore: efficiency,
        duration: item.contentDetails.duration,
        isShorts,
      };
    });

    // Client-side filtering
    return mappedVideos
      .filter(v => {
        const typeMatch = type === 'all' || (type === 'shorts' ? v.isShorts : !v.isShorts);
        const efficiencyMatch = v.efficiencyScore >= minEfficiency;
        return typeMatch && efficiencyMatch;
      })
      .sort((a, b) => b.efficiencyScore - a.efficiencyScore);
  } catch (error: any) {
    console.error('YouTube Search Error:', error);
    throw error;
  }
};

export const getVideoComments = async (videoId: string): Promise<string[]> => {
  const API_KEY = getEffectiveKey();
  try {
    const response = await fetch(
      `${BASE_URL}/commentThreads?part=snippet&videoId=${videoId}&maxResults=50&key=${API_KEY}`
    );
    const data = await response.json();
    if (!data.items) return [];
    return data.items.map((item: any) => item.snippet.topLevelComment.snippet.textDisplay);
  } catch (error) {
    return [];
  }
};
