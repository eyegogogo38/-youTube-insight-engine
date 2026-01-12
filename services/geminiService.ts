
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

export const analyzeVideoContent = async (
  videoTitle: string,
  comments: string[],
  efficiencyScore: number
): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    당신은 유튜브 트렌드 분석가입니다. 아래 영상의 정보와 댓글을 분석하여 성공 요인과 시청자 반응을 요약하고, 다음 영상을 위한 핵심 키워드 5개를 추천해주세요.
    
    영상 제목: ${videoTitle}
    바이럴 효율(구독자 대비 조회수): ${efficiencyScore.toFixed(2)}배
    
    댓글 데이터:
    ${comments.slice(0, 40).join('\n')}
    
    결과는 반드시 한국어 JSON 형식으로 응답하세요.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "이 영상이 성공한 이유에 대한 종합 요약" },
            sentiment: { type: Type.STRING, description: "시청자들의 전반적인 감정 반응 (긍정/부정 등)" },
            audienceFeedback: { type: Type.STRING, description: "시청자들이 가장 많이 언급한 내용이나 니즈" },
            hotKeywords: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "제작을 추천하는 5개의 핵심 키워드 (짧고 명확하게)"
            }
          },
          required: ["summary", "sentiment", "audienceFeedback", "hotKeywords"]
        }
      }
    });

    return JSON.parse(response.text.trim());
  } catch (e: any) {
    console.error("Gemini Analysis Error:", e);
    throw new Error("AI 분석 중 오류가 발생했습니다.");
  }
};

export const generateScriptOutline = async (
  keyword: string,
  isShorts: boolean,
  context: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-flash-preview";

  const prompt = `
    선택된 키워드: "${keyword}"
    콘텐츠 형식: ${isShorts ? '숏폼 (1분 미만)' : '롱폼 영상'}
    참고 문맥: ${context}
    
    위 정보를 바탕으로 유튜브 영상 대본의 '목차(Table of Contents)'를 작성해주세요.
    시청자의 흥미를 유발하는 도입부, 핵심 내용 전개, 마지막 행동 유도(CTA)를 포함해야 합니다.
    반드시 마크다운(Markdown) 형식으로 작성하세요.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    return response.text || "목차를 생성할 수 없습니다.";
  } catch (e) {
    throw new Error("대본 생성 중 오류가 발생했습니다.");
  }
};
