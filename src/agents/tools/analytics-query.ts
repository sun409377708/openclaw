import { Type } from "@sinclair/typebox";
import type { OpenClawConfig } from "../../config/config.js";
import type { AnyAgentTool } from "./common.js";
import { jsonResult, readStringParam } from "./common.js";

/**
 * 企业埋点数据查询工具
 * 用于查询指定 App 的用户行为埋点数据
 */

const AnalyticsQuerySchema = Type.Object({
  app_name: Type.String({
    description: "应用名称，例如: 'main-app', 'mobile-app'",
  }),
  event_name: Type.String({
    description: "事件名称，例如: 'page_view', 'button_click', 'user_login'",
  }),
  start_date: Type.String({
    description: "开始日期，格式: YYYY-MM-DD，例如: '2026-03-01'",
  }),
  end_date: Type.String({
    description: "结束日期，格式: YYYY-MM-DD，例如: '2026-03-06'",
  }),
  filters: Type.Optional(
    Type.Object(
      {
        user_id: Type.Optional(Type.String({ description: "用户ID筛选" })),
        platform: Type.Optional(Type.String({ description: "平台筛选: 'ios', 'android', 'web'" })),
        version: Type.Optional(Type.String({ description: "应用版本筛选" })),
      },
      { description: "可选的筛选条件" },
    ),
  ),
});

interface AnalyticsQueryParams {
  app_name: string;
  event_name: string;
  start_date: string;
  end_date: string;
  filters?: {
    user_id?: string;
    platform?: string;
    version?: string;
  };
}

interface AnalyticsResult {
  success: boolean;
  data?: {
    total_events: number;
    unique_users: number;
    events: Array<{
      timestamp: string;
      user_id: string;
      platform: string;
      version: string;
      properties: Record<string, unknown>;
    }>;
    aggregations: {
      by_platform: Record<string, number>;
      by_hour: Record<string, number>;
    };
  };
  error?: string;
  message?: string;
}

/**
 * 调用企业埋点数据 API
 */
async function queryAnalyticsAPI(params: AnalyticsQueryParams): Promise<AnalyticsResult> {
  const apiUrl = process.env.ANALYTICS_API_URL || "https://analytics-api.example.com/query";
  const apiKey = process.env.ANALYTICS_API_KEY;

  if (!apiKey) {
    return {
      success: false,
      error: "ANALYTICS_API_KEY 环境变量未配置",
      message: "请在配置文件中设置 ANALYTICS_API_KEY",
    };
  }

  try {
    // 构建查询参数
    const queryParams = new URLSearchParams({
      app: params.app_name,
      event: params.event_name,
      start: params.start_date,
      end: params.end_date,
    });

    // 添加可选筛选条件
    if (params.filters?.user_id) {
      queryParams.append("user_id", params.filters.user_id);
    }
    if (params.filters?.platform) {
      queryParams.append("platform", params.filters.platform);
    }
    if (params.filters?.version) {
      queryParams.append("version", params.filters.version);
    }

    const response = await fetch(`${apiUrl}?${queryParams.toString()}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(30000), // 30秒超时
    });

    if (!response.ok) {
      return {
        success: false,
        error: `API 请求失败: ${response.status} ${response.statusText}`,
      };
    }

    const data = await response.json();

    return {
      success: true,
      data: data as AnalyticsResult["data"],
    };
  } catch (error) {
    // 如果 API 未配置，返回模拟数据用于演示
    if (error instanceof Error && error.message.includes("fetch")) {
      return generateMockAnalyticsData(params);
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : "未知错误",
    };
  }
}

/**
 * 生成模拟数据（用于 POC 演示）
 */
function generateMockAnalyticsData(params: AnalyticsQueryParams): AnalyticsResult {
  const mockEvents = [
    {
      timestamp: `${params.start_date}T10:30:00Z`,
      user_id: "user_12345",
      platform: "ios",
      version: "2.1.0",
      properties: { screen: "home", action: "view" },
    },
    {
      timestamp: `${params.start_date}T14:20:00Z`,
      user_id: "user_67890",
      platform: "android",
      version: "2.0.5",
      properties: { screen: "profile", action: "edit" },
    },
    {
      timestamp: `${params.end_date}T09:15:00Z`,
      user_id: "user_11111",
      platform: "web",
      version: "3.0.0",
      properties: { screen: "dashboard", action: "click" },
    },
  ];

  return {
    success: true,
    data: {
      total_events: 156,
      unique_users: 89,
      events: mockEvents,
      aggregations: {
        by_platform: {
          ios: 65,
          android: 58,
          web: 33,
        },
        by_hour: {
          "09": 12,
          "10": 28,
          "14": 45,
          "15": 38,
          "16": 33,
        },
      },
    },
    message: "⚠️ 这是模拟数据（POC 演示）。配置 ANALYTICS_API_KEY 后将使用真实 API。",
  };
}

/**
 * 格式化查询结果为可读文本
 */
function formatAnalyticsResult(result: AnalyticsResult): string {
  if (!result.success) {
    return `❌ 查询失败: ${result.error}`;
  }

  if (!result.data) {
    return "❌ 未返回数据";
  }

  const { data, message } = result;
  let output = "";

  if (message) {
    output += `${message}\n\n`;
  }

  output += `📊 埋点数据查询结果\n`;
  output += `━━━━━━━━━━━━━━━━━━━━\n\n`;
  output += `📈 总体统计:\n`;
  output += `  • 事件总数: ${data.total_events}\n`;
  output += `  • 独立用户: ${data.unique_users}\n\n`;

  output += `📱 平台分布:\n`;
  for (const [platform, count] of Object.entries(data.aggregations.by_platform)) {
    output += `  • ${platform}: ${count} 次\n`;
  }
  output += `\n`;

  output += `🕐 时段分布:\n`;
  for (const [hour, count] of Object.entries(data.aggregations.by_hour)) {
    output += `  • ${hour}:00 - ${count} 次\n`;
  }
  output += `\n`;

  output += `📋 最近事件样本 (${data.events.length} 条):\n`;
  for (const event of data.events.slice(0, 5)) {
    output += `  • ${event.timestamp} | ${event.platform} | 用户: ${event.user_id}\n`;
    output += `    属性: ${JSON.stringify(event.properties)}\n`;
  }

  return output;
}

export function createAnalyticsQueryTool(_cfg: OpenClawConfig): AnyAgentTool {
  return {
    label: "Analytics Query",
    name: "query_analytics",
    description:
      "查询企业应用的埋点数据。可以按应用名称、事件名称、日期范围和其他条件筛选用户行为数据。返回事件统计、用户数、平台分布等信息。",
    parameters: AnalyticsQuerySchema,
    execute: async (_toolCallId, args) => {
      const params = args as Record<string, unknown>;
      const appName = readStringParam(params, "app_name", { required: true });
      const eventName = readStringParam(params, "event_name", { required: true });
      const startDate = readStringParam(params, "start_date", { required: true });
      const endDate = readStringParam(params, "end_date", { required: true });

      // 验证日期格式
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(startDate) || !dateRegex.test(endDate)) {
        return jsonResult({
          error: "日期格式错误，请使用 YYYY-MM-DD 格式",
        });
      }

      // 读取可选筛选条件
      const filters: AnalyticsQueryParams["filters"] = {};
      if (params.filters && typeof params.filters === "object") {
        const filterObj = params.filters as Record<string, unknown>;
        if (filterObj.user_id) {
          filters.user_id = readStringParam(filterObj, "user_id");
        }
        if (filterObj.platform) {
          filters.platform = readStringParam(filterObj, "platform");
        }
        if (filterObj.version) {
          filters.version = readStringParam(filterObj, "version");
        }
      }

      // 调用 API 查询
      const result = await queryAnalyticsAPI({
        app_name: appName,
        event_name: eventName,
        start_date: startDate,
        end_date: endDate,
        filters: Object.keys(filters).length > 0 ? filters : undefined,
      });

      // 格式化结果
      const formattedResult = formatAnalyticsResult(result);

      return jsonResult({
        result: formattedResult,
      });
    },
  };
}
