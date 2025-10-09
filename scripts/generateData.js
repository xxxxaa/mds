import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 解析 AI 工具目录数据
async function parseAIToolsData() {
  const baseDir = path.join(__dirname, '../public/data');
  const tools = [];

  console.log('Parsing AI tools data from:', baseDir);

  try {
    const entries = fs.readdirSync(baseDir, { withFileTypes: true });

    // 需要跳过的文件
    const skipFiles = ['stats.json', 'tools.json', 'assets.json'];

    for (const entry of entries) {
      if (entry.isFile() && 
          entry.name.endsWith('.json') && 
          !skipFiles.includes(entry.name)) {
        console.log(`Processing tool file: ${entry.name}`);
        const toolData = await parseToolFile(path.join(baseDir, entry.name), entry.name);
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

// 解析单个工具 JSON 文件
async function parseToolFile(filePath, filename) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const toolData = JSON.parse(content);
    
    // 确保工具数据有正确的结构
    if (toolData && typeof toolData === 'object') {
      // 如果数据已经有正确的结构，直接返回
      if (toolData.name && toolData.slug) {
        return toolData;
      }
      
      // 否则，尝试从文件名推断工具信息
      const name = filename.replace('.json', '');
      const slug = name.toLowerCase().replace(/[\s&]+/g, '-').replace(/[^a-z0-9-]/g, '');
      
      return {
        name: name,
        slug: slug,
        prompts: toolData.prompts || [],
        tools: toolData.tools || [],
        readme: toolData.readme || null,
        lastModified: toolData.lastModified || new Date().toISOString(),
        isCollection: toolData.isCollection || false,
        subApps: toolData.subApps || []
      };
    }
  } catch (error) {
    console.error(`Error parsing tool file ${filePath}:`, error);
    return null;
  }
  
  return null;
}

// 解析单个工具目录
async function parseToolDirectory(toolDir, name) {
  const tool = {
    name,
    slug: name.toLowerCase().replace(/[\s&]+/g, '-').replace(/[^a-z0-9-]/g, ''),
    prompts: [],
    tools: [],
    readme: null,
    lastModified: null,
    isCollection: false,
    subApps: []
  };

  try {
    const files = fs.readdirSync(toolDir);
    let latestModified = 0;

    // 特殊处理 "Open Source prompts" 目录
    if (name === 'Open Source prompts') {
      tool.isCollection = true;

      for (const file of files) {
        const filePath = path.join(toolDir, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
          // 递归解析子应用
          const subApp = await parseToolDirectory(filePath, file);
          if (subApp && (subApp.prompts.length > 0 || subApp.tools.length > 0)) {
            // 给子应用添加父级标识
            subApp.parentCollection = name;
            subApp.fullName = `${name} / ${file}`;
            tool.subApps.push(subApp);

            if (stat.mtime.getTime() > latestModified) {
              latestModified = stat.mtime.getTime();
              tool.lastModified = stat.mtime.toISOString();
            }
          }
        }
      }

      return tool;
    }

    // 正常处理其他目录
    for (const file of files) {
      const filePath = path.join(toolDir, file);
      const stat = fs.statSync(filePath);

      if (stat.mtime.getTime() > latestModified) {
        latestModified = stat.mtime.getTime();
        tool.lastModified = stat.mtime.toISOString();
      }

      if (stat.isFile()) {
        if (file.endsWith('.txt')) {
          // 系统提示词文件
          const content = fs.readFileSync(filePath, 'utf-8');
          tool.prompts.push({
            name: file.replace('.txt', ''),
            content,
            filename: file,
            size: stat.size,
            lastModified: stat.mtime.toISOString()
          });
        } else if (file.endsWith('.json')) {
          // 工具配置文件
          try {
            const content = fs.readFileSync(filePath, 'utf-8');
            const jsonData = JSON.parse(content);
            tool.tools.push({
              name: file.replace('.json', ''),
              config: jsonData,
              filename: file,
              size: stat.size,
              lastModified: stat.mtime.toISOString()
            });
          } catch (jsonError) {
            console.warn(`Failed to parse JSON file ${filePath}:`, jsonError.message);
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

// 生成统计信息
function generateStats(tools) {
  const stats = {
    totalTools: tools.length,
    totalPrompts: tools.reduce((sum, tool) => sum + tool.prompts.length, 0),
    totalToolConfigs: tools.reduce((sum, tool) => sum + tool.tools.length, 0),
    toolsWithReadme: tools.filter(tool => tool.readme).length,
    categories: {},
    lastUpdated: new Date().toISOString()
  };

  // 按类别统计
  tools.forEach(tool => {
    let category = 'Other';
    const name = tool.name.toLowerCase();

    if (name.includes('code') || name.includes('cursor') || name.includes('vscode') || name.includes('xcode')) {
      category = 'Code Editors';
    } else if (name.includes('ai') || name.includes('claude') || name.includes('gpt') || name.includes('devin')) {
      category = 'AI Assistants';
    } else if (name.includes('dev') || name.includes('build') || name.includes('replit')) {
      category = 'Development Platforms';
    } else if (name.includes('notion') || name.includes('perplexity')) {
      category = 'Productivity Tools';
    }

    if (!stats.categories[category]) {
      stats.categories[category] = 0;
    }
    stats.categories[category]++;
  });

  return stats;
}

// 主函数
async function main() {
  console.log('Starting data generation...');

  const rawTools = await parseAIToolsData();

  // 展开集合类型的工具（如 Open Source prompts）
  const tools = [];
  for (const tool of rawTools) {
    if (tool.isCollection && tool.subApps.length > 0) {
      // 将子应用添加为独立项目
      tools.push(...tool.subApps);
      console.log(`Expanded collection "${tool.name}" into ${tool.subApps.length} sub-applications`);
    } else {
      tools.push(tool);
    }
  }

  const stats = generateStats(tools);

  // 确保输出目录存在
  const outputDir = path.join(__dirname, '../public/data');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // 写入数据文件
  fs.writeFileSync(
    path.join(outputDir, 'tools.json'),
    JSON.stringify(tools, null, 2)
  );

  fs.writeFileSync(
    path.join(outputDir, 'stats.json'),
    JSON.stringify(stats, null, 2)
  );

  // 为每个工具生成单独的详细文件
  tools.forEach(tool => {
    fs.writeFileSync(
      path.join(outputDir, `${tool.slug}.json`),
      JSON.stringify(tool, null, 2)
    );
  });

  console.log(`Generated data for ${tools.length} tools`);
  console.log(`Total prompts: ${stats.totalPrompts}`);
  console.log(`Total tool configs: ${stats.totalToolConfigs}`);
  console.log('Data generation completed!');
}

main().catch(console.error);