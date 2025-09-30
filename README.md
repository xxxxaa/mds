# AI Tools Prompts Viewer

A React-based frontend application for visualizing and exploring system prompts and tool configurations from various AI development platforms.

## Features

- 📊 **Overview Dashboard** - Statistics and categories of all AI tools
- 🔍 **Advanced Search** - Search through tool names, prompts, and configurations
- 🏷️ **Category Filtering** - Filter tools by category (Code Editors, AI Assistants, etc.)
- 📝 **Prompt Viewer** - View and analyze system prompts with formatted/raw modes
- ⚙️ **Config Viewer** - Explore JSON configurations with structured/raw views
- 📱 **Responsive Design** - Works on desktop and mobile devices

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Generate data from the prompts directory:
```bash
npm run generate-data
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Build for Production

```bash
npm run build
```

This will generate the data and build the application to the `dist` directory.

## Project Structure

```
frontend/
├── public/
│   ├── data/          # Generated JSON data files
│   └── index.html
├── scripts/
│   └── generateData.js # Script to parse and generate data
├── src/
│   ├── components/    # React components
│   ├── utils/         # Utility functions
│   ├── styles/        # CSS styles
│   ├── App.jsx        # Main application component
│   └── main.jsx       # Application entry point
├── package.json
└── vite.config.js
```

## Data Generation

The application uses a build-time data generation process that:

1. Scans the `../prompt/system-prompts-and-models-of-ai-tools/` directory
2. Parses all `.txt` (prompts) and `.json` (tool configs) files
3. Generates static JSON files in `public/data/` for the frontend to consume
4. Creates statistical summaries and categorizations

## Components

- **ToolCard** - Individual tool preview cards
- **ToolDetail** - Detailed view of a selected tool
- **PromptViewer** - Display and analyze system prompts
- **ToolConfigViewer** - Explore JSON configurations with collapsible structure

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production (includes data generation)
- `npm run preview` - Preview production build
- `npm run generate-data` - Generate data files only
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues

## Contributing

1. Make changes to the source code
2. Run `npm run generate-data` to update data if needed
3. Test your changes with `npm run dev`
4. Build for production with `npm run build`