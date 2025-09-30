// 客户端数据解析器 - 用于浏览器环境
export async function fetchToolsData() {
  try {
    const response = await fetch('/data/tools.json');
    if (!response.ok) {
      throw new Error('Failed to fetch tools data');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching tools data:', error);
    return [];
  }
}

// 获取统计数据
export async function fetchStatsData() {
  try {
    const response = await fetch('/data/stats.json');
    if (!response.ok) {
      throw new Error('Failed to fetch stats data');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching stats data:', error);
    return null;
  }
}

// 从静态文件加载工具数据
export async function loadToolData(toolName) {
  try {
    // 这里需要根据实际的文件结构来调整路径
    const response = await fetch(`/data/${toolName}.json`);
    if (!response.ok) {
      throw new Error(`Failed to load data for ${toolName}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error loading tool data for ${toolName}:`, error);
    return null;
  }
}

// 解析提示词内容
export function parsePromptContent(content) {
  const lines = content.split('\n');
  const sections = [];
  let currentSection = null;

  lines.forEach((line, index) => {
    // 检测标题行
    if (line.startsWith('#')) {
      if (currentSection) {
        sections.push(currentSection);
      }
      currentSection = {
        title: line.replace(/^#+\s*/, ''),
        level: (line.match(/^#+/) || [''])[0].length,
        content: [],
        startLine: index
      };
    } else if (currentSection) {
      currentSection.content.push(line);
    } else {
      // 没有标题的内容
      if (!sections.length || sections[sections.length - 1].title !== 'Introduction') {
        sections.push({
          title: 'Introduction',
          level: 1,
          content: [line],
          startLine: index
        });
      } else {
        sections[sections.length - 1].content.push(line);
      }
    }
  });

  if (currentSection) {
    sections.push(currentSection);
  }

  return sections.map(section => ({
    ...section,
    content: section.content.join('\n').trim()
  }));
}

// 解析工具配置
export function parseToolConfig(config) {
  if (Array.isArray(config)) {
    return {
      type: 'array',
      count: config.length,
      items: config,
      preview: config.slice(0, 3) // 预览前3个项目
    };
  }

  if (typeof config === 'object' && config !== null) {
    const keys = Object.keys(config);
    return {
      type: 'object',
      keyCount: keys.length,
      keys,
      structure: keys.reduce((acc, key) => {
        acc[key] = typeof config[key];
        return acc;
      }, {}),
      preview: keys.slice(0, 5).reduce((acc, key) => {
        acc[key] = config[key];
        return acc;
      }, {})
    };
  }

  return {
    type: typeof config,
    value: config
  };
}

// 获取工具类别
export function categorizeTools(tools) {
  const categories = {};

  tools.forEach(tool => {
    // 基于名称进行简单分类
    let category = 'Other';

    if (tool.name.toLowerCase().includes('code') ||
        tool.name.toLowerCase().includes('cursor') ||
        tool.name.toLowerCase().includes('vscode')) {
      category = 'Code Editors';
    } else if (tool.name.toLowerCase().includes('ai') ||
               tool.name.toLowerCase().includes('claude') ||
               tool.name.toLowerCase().includes('gpt')) {
      category = 'AI Assistants';
    } else if (tool.name.toLowerCase().includes('dev') ||
               tool.name.toLowerCase().includes('build')) {
      category = 'Development Tools';
    }

    if (!categories[category]) {
      categories[category] = [];
    }
    categories[category].push(tool);
  });

  return categories;
}