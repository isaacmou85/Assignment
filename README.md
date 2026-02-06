# Document Summarizer App

A modern document summarization application built with Next.js, React, and AI integration.

## 🏗️ Architecture

- **Frontend**: Next.js with React & App Router
- **Backend**: Next.js Serverless Functions (API Routes)
- **Database**: Supabase PostgreSQL
- **Storage**: Supabase Object Storage
- **AI Service**: GitHub-hosted GPT-4.1-mini Model

## 📋 Features

- Upload PDF and TXT files
- AI-powered document summarization
- View all uploaded documents with their summaries
- Delete documents
- Responsive UI with modern design
- Real-time document management

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- GitHub Models API key

### Installation

1. Clone or navigate to the project directory

2. Install dependencies:

```bash
npm install
```

3. Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_key
GITHUB_AI_API_KEY=your_github_models_api_key
```

4. Set up Supabase:

   - Create a new Supabase project
   - Create a `documents` table with columns:
     - `id` (uuid, primary key)
     - `file_name` (text)
     - `file_path` (text)
     - `file_type` (text)
     - `text_content` (text)
     - `summary` (text)
     - `created_at` (timestamp)
   
   - Create a storage bucket named `documents` (public or private based on your needs)

5. Run the development server:

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📁 Project Structure

```
app/
├── api/
│   ├── documents/
│   │   ├── route.ts          # GET all documents
│   │   └── [id]/route.ts     # GET/DELETE specific document
│   └── upload/
│       └── route.ts           # POST file upload & summarization
├── layout.tsx                 # Root layout
├── page.tsx                   # Main page component
├── page.module.css            # Page styles
├── globals.css                # Global styles
package.json                   # Dependencies
tsconfig.json                  # TypeScript config
next.config.ts                 # Next.js config
```

## 🛠️ API Endpoints

### GET `/api/documents`
Fetch all documents with their summaries

### GET `/api/documents/[id]`
Fetch a specific document by ID

### POST `/api/upload`
Upload a file and generate summary
- Accepts: PDF and TXT files
- Returns: File ID, name, and generated summary

### DELETE `/api/documents/[id]`
Delete a document and its associated files

## 🔧 Environment Variables

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `GITHUB_AI_API_KEY` | GitHub Models API key for GPT-4.1-mini |

## 📦 Build & Deployment

Build for production:

```bash
npm run build
npm start
```

### Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push

## 🎨 Technologies Used

- **React 18**: UI library
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type safety
- **Supabase**: Backend-as-a-service (Database & Storage)
- **Axios**: HTTP client
- **CSS Modules**: Component-scoped styling

## 📝 Notes

- The app uses GitHub Models API for AI summarization (GPT-4.1-mini)
- Files are stored in Supabase object storage
- Document metadata and summaries are cached in PostgreSQL
- The frontend is fully responsive and works on mobile devices

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

MIT License
