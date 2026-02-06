# Setup Instructions

## 1. Prerequisites Installation

```bash
npm install
```

## 2. Supabase Setup

### Create Supabase Account
1. Go to https://supabase.com
2. Sign up and create a new project
3. Note your project URL and API keys

### Create Database Table

In Supabase SQL Editor, run:

```sql
CREATE TABLE documents (
  id UUID PRIMARY KEY,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type TEXT NOT NULL,
  text_content TEXT,
  summary TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_documents_created_at ON documents(created_at DESC);
```

### Create Storage Bucket

1. Go to Storage in Supabase dashboard
2. Create a new bucket called `documents`
3. Set to public if you want direct access, or private for controlled access

## 3. GitHub Models API Setup

1. Get your API key from GitHub: https://github.com/marketplace/models
2. Create a token with appropriate permissions

## 4. Environment Configuration

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Update `.env.local` with your credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
GITHUB_AI_API_KEY=github_pat_xxxxx
```

## 5. Run Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser

## 6. Test the Application

1. Upload a sample PDF or TXT file
2. Wait for AI summarization
3. View generated summary
4. Manage your documents

## Deployment to Vercel

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel Settings
4. Deploy automatically

## Troubleshooting

### "Database error" on upload
- Check Supabase credentials
- Verify `documents` table exists
- Check if bucket exists

### AI summarization fails
- Verify GitHub API key is valid
- Check token has required permissions
- Check API rate limits

### File upload fails
- Ensure bucket is created
- Check file size (keep under 10MB)
- Verify file type is PDF or TXT
