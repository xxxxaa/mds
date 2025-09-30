import fs from 'fs';
import path from 'path';

// 解析 AI 工具目录数据
export async function parseAIToolsData() {
  const baseDir = '../prompt/system-prompts-and-models-of-ai-tools';
  const tools = [];

  try {
    const entries = fs.readdirSync(baseDir, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.isDirectory() && !entry.name.startsWith('.')) {
        const toolDir = path.join(baseDir, entry.name);
        const toolData = await parseToolDirectory(toolDir, entry.name);
        if (toolData) {
          tools.push(toolData);
        }
      }
    }
  } catch (error) {
    console.error('Error parsing AI tools data:', error);
  }

  return tools;
}

// 解析单个工具目录
async function parseToolDirectory(toolDir, name) {
  const tool = {
    name,
    slug: name.toLowerCase().replace(/\s+/g, '-'),
    prompts: [],
    tools: [],
    readme: null
  };

  try {
    const files = fs.readdirSync(toolDir);

    for (const file of files) {
      const filePath = path.join(toolDir, file);
      const stat = fs.statSync(filePath);

      if (stat.isFile()) {
        if (file.endsWith('.txt')) {
          // 系统提示词文件
          const content = fs.readFileSync(filePath, 'utf-8');
          tool.prompts.push({
            name: file.replace('.txt', ''),
            content,
            filename: file
          });
        } else if (file.endsWith('.json')) {
          // 工具配置文件
          try {
            const content = fs.readFileSync(filePath, 'utf-8');
            const jsonData = JSON.parse(content);
            tool.tools.push({
              name: file.replace('.json', ''),
              config: jsonData,
              filename: file
            });
          } catch (jsonError) {
            console.warn(`Failed to parse JSON file ${filePath}:`, jsonError);
          }
        } else if (file.toLowerCase() === 'readme.md') {
          // README 文件
          tool.readme = fs.readFileSync(filePath, 'utf-8');
        }
      }
    }
  } catch (error) {
    console.error(`Error parsing tool directory ${toolDir}:`, error);
    return null;
  }

  return tool;
}

// 获取工具统计信息
export function getToolsStats(tools) {
  return {
    totalTools: tools.length,
    totalPrompts: tools.reduce((sum, tool) => sum + tool.prompts.length, 0),
    totalToolConfigs: tools.reduce((sum, tool) => sum + tool.tools.length, 0),
    toolsWithReadme: tools.filter(tool => tool.readme).length
  };
}

// 搜索工具
export function searchTools(tools, query) {
  if (!query.trim()) return tools;

  const lowercaseQuery = query.toLowerCase();

  return tools.filter(tool => {
    // 搜索工具名称
    if (tool.name.toLowerCase().includes(lowercaseQuery)) {
      return true;
    }

    // 搜索提示词内容
    if (tool.prompts.some(prompt =>
      prompt.content.toLowerCase().includes(lowercaseQuery) ||
      prompt.name.toLowerCase().includes(lowercaseQuery)
    )) {
      return true;
    }

    // 搜索工具配置
    if (tool.tools.some(toolConfig =>
      JSON.stringify(toolConfig.config).toLowerCase().includes(lowercaseQuery) ||
      toolConfig.name.toLowerCase().includes(lowercaseQuery)
    )) {
      return true;
    }

    return false;
  });
}