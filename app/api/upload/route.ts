import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import pdfParse from 'pdf-parse';

async function generateSummary(text: string): Promise<string> {
  try {
    const apiKey = process.env.GITHUB_AI_API_KEY;
    if (!apiKey) {
      throw new Error('AI API key not configured');
    }

    const response = await fetch(
      'https://models.inference.ai.azure.com/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are a helpful assistant that summarizes documents concisely in 2-3 sentences.',
            },
            {
              role: 'user',
              content: `Please provide a concise summary of the following text:\n\n${text.slice(
                0,
                3000
              )}`,
            },
          ],
          model: 'gpt-4.1-mini',
          temperature: 0.7,
          max_tokens: 500,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`AI Service error: ${errorData.message || response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error('AI Service Error:', error);
    throw error;
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.type.match(/(text\/plain|application\/pdf)/)) {
      return NextResponse.json(
        { error: 'Only PDF and TXT files are allowed' },
        { status: 400 }
      );
    }

    const buffer = await file.arrayBuffer();
    const fileId = uuidv4();
    const fileName = `${fileId}-${file.name}`;

    // Extract text from file
    let extractedText = '';
    const buf = Buffer.from(buffer);
    if (file.type === 'text/plain') {
      extractedText = buf.toString('utf-8');
    } else if (file.type === 'application/pdf') {
      try {
        const pdfData = await pdfParse(buf as Buffer);
        extractedText = (pdfData && pdfData.text) ? pdfData.text : '';
      } catch (pdfErr) {
        console.error('PDF parsing failed, falling back to raw text slice:', pdfErr);
        extractedText = buf.toString('utf-8').slice(0, 2000);
      }
    } else {
      // Unknown binary type, fall back to limited raw text
      extractedText = buf.toString('utf-8').slice(0, 2000);
    }

    // Remove null bytes which PostgreSQL `text` cannot store and
    // which cause "unsupported Unicode escape sequence" errors.
    if (extractedText) {
      extractedText = extractedText.replace(/\u0000|\0/g, '');
    }

    // Initialize Supabase client
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY || ''
    );

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(fileName, buffer, { contentType: file.type });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return NextResponse.json(
        { error: 'Failed to upload file' },
        { status: 500 }
      );
    }

    // Get AI summarization
    let summary = '';
    try {
      summary = await generateSummary(extractedText);
    } catch (aiError) {
      console.error('AI service error:', aiError);
      summary =
        'Summary generation failed. The document was uploaded but summarization encountered an error.';
    }

    // Save metadata and summary to database
    const { error: dbError } = await supabase
      .from('documents')
      .insert([
        {
          id: fileId,
          file_name: file.name,
          file_path: fileName,
          file_type: file.type,
          text_content: extractedText.slice(0, 5000),
          summary: summary,
          created_at: new Date().toISOString(),
        },
      ]);

    if (dbError) {
      console.error('Database error:', dbError);
      // Clean up uploaded file if database insert fails
      await supabase.storage.from('documents').remove([fileName]);
      return NextResponse.json(
        { error: 'Failed to save metadata' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      fileId,
      fileName: file.name,
      summary,
      message: 'File uploaded and summarized successfully',
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
