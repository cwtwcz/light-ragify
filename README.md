# light-ragify

light-ragify is a lightweight, local web interface for querying your documents using the LightRAG library. It allows you to place documents in a folder, index them, and chat with them using OpenAI models (or compatible alternatives), with a clean, modern UI.

## Features
- **Local Indexing**: Place `.txt`, `.md`, `.html`, or `.pdf` files in the `inputs/` directory.
- **RAG Powered**: Utilizes `LightRAG` for semantic search and retrieval.
- **Modern UI**: Sleek, glassmorphic chat interface with document browsing.
- **Source Attribution**: View exactly which documents were used to answer your query.
- **Configurable Models**: Easily switch LLM models (e.g., `gpt-4o-mini`) via `.env`.

## Prerequisites
- Python 3.10+
- Node.js (v18+) and npm
- An OpenAI API Key

## Setup Instructions

### 1. Backend Setup (Python)

Open your terminal in the root directory of the project and run the following commands:

```bash
# Create a virtual environment
python3 -m venv venv

# Activate the virtual environment
# On Mac/Linux:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install the required dependencies
pip install -r requirements.txt
```

### 2. Configuration

Create a `.env` file in the root directory based on the provided template:

```bash
cp .env.example .env
```

Open the `.env` file and configure it:
```ini
WORKING_DIR=./rag_storage
INPUT_DIR=./inputs
LLM_MODEL=gpt-4o-mini # Or your preferred model, e.g., gpt-5-nano
OPENAI_API_KEY=your_openai_api_key_here
```

### 3. Frontend Setup & Build

The backend is configured to serve the static production build of the frontend. You need to install the frontend dependencies and build it once.

```bash
# Navigate to the UI folder
cd ui

# Install dependencies
npm install

# Build the production static files
npm run build

# Return to the root directory
cd ..
```

## Running the Application

Once the setup is complete, you only need to run the Python server. Ensure your virtual environment is active.

```bash
# Start the FastAPI server
python server.py
```

- Open your web browser and navigate to: **http://localhost:8000**

## Usage Guide
1. **Add Documents:** Place your supported files (`.pdf`, `.txt`, `.md`, `.html`) into the `inputs/` folder (created automatically in the root directory).
2. **Index:** Open the web UI, open the left sidebar (if on desktop), and click the **"Re-scan"** button to build the vector index.
3. **Chat:** Use the chat panel to ask questions. You can toggle the retrieval mode (Naive, Local, Global, Hybrid) in the top right corner.
