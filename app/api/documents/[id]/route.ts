import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  void request;
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY || ''
    );

    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Document not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  void request;
  console.log('DELETE /api/documents/[id] - params.id:', params.id);

  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || '',
      process.env.SUPABASE_SERVICE_ROLE_KEY || ''
    );

    // Get document to find file path - don't use .single() to avoid error on 0 rows
    const { data: docs, error: fetchError } = await supabase
      .from('documents')
      .select('file_path')
      .eq('id', params.id);

    console.log('Fetch doc result:', { docs, fetchError });

    if (fetchError) {
      console.error('Fetch error:', fetchError);
      return NextResponse.json(
        { error: 'Failed to fetch document', details: fetchError.message },
        { status: 500 }
      );
    }

    // Delete from storage if file_path exists
    const doc = docs?.[0];
    if (doc?.file_path) {
      console.log('Deleting from storage:', doc.file_path);
      const storageResult = await supabase.storage.from('documents').remove([doc.file_path]);
      console.log('Storage delete result:', storageResult);
    } else {
      console.log('No file_path found or document not in DB, skipping storage delete');
    }

    // Delete from database
    console.log('Deleting from database with id:', params.id);
    const { error: deleteError } = await supabase
      .from('documents')
      .delete()
      .eq('id', params.id);

    console.log('Database delete result:', { deleteError });

    if (deleteError) {
      console.error('Delete database error:', deleteError);
      return NextResponse.json(
        { error: 'Failed to delete document', details: deleteError.message },
        { status: 500 }
      );
    }

    console.log('Document deleted successfully:', params.id);
    return NextResponse.json({
      success: true,
      message: 'Document deleted successfully',
    });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: String(error) },
      { status: 500 }
    );
  }
}
