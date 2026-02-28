import { GoogleGenAI } from '@google/genai';
import { Report, Source } from '../store/useReportStore';

export async function generateResearchReport(
  reportId: string,
  topic: string,
  options: { tone: string; depth: string; includeCharts: boolean },
  updateReport: (id: string, updates: Partial<Report>) => void
) {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const systemInstruction = `
      You are an expert AI research agent. Your task is to generate an in-depth, well-structured research report on the given topic.
      
      Requirements:
      - Tone: ${options.tone}
      - Depth: ${options.depth}
      - Include Visualizations: ${options.includeCharts}
      
      Format the output in clean Markdown.
      If 'Include Visualizations' is true, you MUST include at least one Mermaid.js diagram (e.g., flowchart, sequence diagram, pie chart) to illustrate key concepts. Wrap the Mermaid code in a markdown code block with the language 'mermaid'.
      
      Structure the report with clear headings, bullet points, and paragraphs.
      Ensure the content is highly informative, accurate, and engaging.
    `;

    const response = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview',
      contents: `Research Topic: ${topic}`,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
      },
    });

    let fullText = '';
    let sources: Source[] = [];

    for await (const chunk of response) {
      if (chunk.text) {
        fullText += chunk.text;
        updateReport(reportId, { content: fullText });
      }
      
      // Extract grounding metadata for sources
      const chunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks && chunks.length > 0) {
        const newSources = chunks
          .filter(c => c.web?.uri && c.web?.title)
          .map(c => ({
            title: c.web!.title,
            url: c.web!.uri,
            snippet: c.web!.title // Using title as snippet if snippet is not available directly
          }));
        
        // Merge unique sources
        const uniqueSources = [...sources];
        for (const ns of newSources) {
          if (!uniqueSources.some(s => s.url === ns.url)) {
            uniqueSources.push(ns);
          }
        }
        sources = uniqueSources;
        updateReport(reportId, { sources });
      }
    }

    updateReport(reportId, { status: 'completed' });
  } catch (error: any) {
    console.error('Error generating report:', error);
    updateReport(reportId, { status: 'error', error: error.message || 'Failed to generate report.' });
    throw error;
  }
}
