
import { GoogleGenAI, Type } from "@google/genai";
import { AppraisalSchema, AssessmentResult, RoleLevel, Category } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const parseAppraisalDocument = async (text: string): Promise<AppraisalSchema> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `请分析提供的测试人员绩效考核文档。
    提取结构化的评分逻辑、角色和分类。
    重点是为以下职级创建可用的评分方案：初级 (Junior)、中级 (Middle)、高级 (Senior) 和 管理人员 (Manager)。
    
    注意：所有提取的内容（标题、描述、指标名称）必须使用中文。
    
    文档内容：
    ${text}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "考核系统名称（中文）" },
          version: { type: Type.STRING, description: "版本号" },
          criteria: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING, enum: Object.values(Category) },
                title: { type: Type.STRING, description: "指标标题（中文）" },
                description: { type: Type.STRING, description: "详细说明（中文）" },
                weight: { type: Type.NUMBER, description: "权重分数" },
                maxScore: { type: Type.NUMBER, description: "该项最高原始分（通常为10或实际计算值）" },
                roles: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING, enum: Object.values(RoleLevel) } 
                }
              },
              required: ["category", "title", "description", "weight", "maxScore"]
            }
          },
          gradeRules: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                grade: { type: Type.STRING, description: "等级名称（如 S, A, B, C, D）" },
                minScore: { type: Type.NUMBER, description: "该等级所需的最低分" },
                description: { type: Type.STRING, description: "等级含义说明（中文）" }
              }
            }
          }
        },
        required: ["name", "version", "criteria", "gradeRules"]
      },
    },
  });

  try {
    const data = JSON.parse(response.text || "{}");
    data.criteria = data.criteria.map((c: any, i: number) => ({ ...c, id: `c-${i}` }));
    return {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now()
    } as AppraisalSchema;
  } catch (e) {
    console.error("解析错误", e);
    throw new Error("无法解析考核文档结构，请确保上传的内容完整且清晰。");
  }
};

export const generateAppraisalReport = async (
  schema: AppraisalSchema,
  role: RoleLevel,
  scores: Record<string, number>,
  finalSummary: any,
  attachments: string[]
): Promise<AssessmentResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `作为一名资深人力资源专家，请基于《${schema.name} ${schema.version}》标准，为一名 [${role}] 生成绩效考核报告。
    
    评分详情：${JSON.stringify(scores)}
    计算汇总：${JSON.stringify(finalSummary)}
    提供的佐证材料列表：${attachments.join(', ') || '无'}
    
    要求：
    1. 必须全程使用中文。
    2. 提供专业的反馈总结，分析其优势与待改进点。如果在反馈中能提到提供的佐证材料（如缺陷统计、用例文档等），会更显专业。
    3. 提供 3 条具体的、可操作的职业成长建议。`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          feedback: { type: Type.STRING, description: "专业的绩效反馈总结（中文）" },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3条成长建议（中文）" }
        },
        required: ["feedback", "recommendations"]
      }
    }
  });

  try {
    const analysis = JSON.parse(response.text || "{}");
    return {
      ...finalSummary,
      feedback: analysis.feedback,
      recommendations: analysis.recommendations,
      attachments
    };
  } catch (e) {
    console.error("生成报告解析错误", e);
    throw new Error("生成报告时出错，请重试。");
  }
};
