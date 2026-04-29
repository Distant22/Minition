import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { supabase } from '@/lib/supabase';

export interface Document {
  id: string;
  title: string;
  content: string;
  cover_url?: string;
  icon?: string;
  user_email: string;
  created_at?: string;
}

interface DocumentState {
  items: Document[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: DocumentState = {
  items: [],
  status: 'idle',
};

// 1. 獲取所有筆記
export const fetchDocuments = createAsyncThunk(
  'documents/fetchDocuments',
  async (email: string) => {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('user_email', email)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data as Document[];
  }
);

// 2. 新增或更新筆記 (Upsert)
export const syncDocument = createAsyncThunk(
  'documents/syncDocument',
  async (doc: Document) => {
    const { data, error } = await supabase
      .from('documents')
      .upsert({
        id: doc.id,
        title: doc.title,
        content: doc.content,
        user_email: doc.user_email,
        cover_url: doc.cover_url,
        icon: doc.icon
      })
      .select()
      .single();

    if (error) throw error;
    return data as Document;
  }
);

// 3. 刪除筆記
export const removeDocument = createAsyncThunk(
  'documents/removeDocument',
  async (id: string) => {
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return id;
  }
);

export const documentSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    // 為了讓 UI 反應更快，我們先在本地端更新
    localUpdateDocument: (state, action: PayloadAction<{ id: string; title?: string; content?: string; icon?: string }>) => {
      const doc = state.items.find(d => d.id === action.payload.id);
      if (doc) {
        if (action.payload.title !== undefined) doc.title = action.payload.title;
        if (action.payload.content !== undefined) doc.content = action.payload.content;
        if (action.payload.icon !== undefined) doc.icon = action.payload.icon;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDocuments.fulfilled, (state, action) => {
        state.items = action.payload;
        state.status = 'succeeded';
      })
      .addCase(syncDocument.fulfilled, (state, action) => {
        const index = state.items.findIndex(d => d.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        } else {
          state.items.unshift(action.payload);
        }
      })
      .addCase(removeDocument.fulfilled, (state, action) => {
        state.items = state.items.filter(d => d.id !== action.payload);
      });
  },
});

export const { localUpdateDocument } = documentSlice.actions;
export default documentSlice.reducer;