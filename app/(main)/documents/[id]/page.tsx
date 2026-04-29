'use client'
import { useState, useRef, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import { Plus, Loader2, Smile, Image as ImageIcon } from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/lib/hooks";
import { localUpdateDocument, syncDocument } from "@/lib/features/documentSlice";
import { useParams } from "next/navigation";

export default function DocumentIdPage() {
  const params = useParams();
  const dispatch = useAppDispatch();
  const documentId = params.id as string;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  // 從 Redux 取得資料與狀態
  const { items, status } = useAppSelector((state) => state.documents);
  const document = items.find((doc) => doc.id === documentId);

  const [isPreview, setIsPreview] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const adjustHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'; // 先重設高度
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`; // 設定為內容高度
    }
  };

  useEffect(() => {
    if (!document) return;

    const timer = setTimeout(() => {
      dispatch(syncDocument(document));
      console.log("自動同步中...");
    }, 500);

    return () => clearTimeout(timer);
    // 加上 document.icon，確保 icon 變動也會觸發這個同步
  }, [document?.title, document?.content, document?.icon, dispatch]);

  useEffect(() => {
    adjustHeight();
  }, [document?.content, isPreview]);
  
  // --- 事件處理 ---

  const onTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    // 立即更新本地 UI (Redux)，讓 Sidebar 跟著變
    dispatch(localUpdateDocument({ id: documentId, title: newTitle }));
  };

  const onContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    // 立即更新本地 UI
    dispatch(localUpdateDocument({ id: documentId, content: newContent }));
  };

  // 1. 修正後的點擊 Emoji
  const onEmojiClick = (emojiData: EmojiClickData) => {
    if (!document) return;
    dispatch(localUpdateDocument({ id: documentId, icon: emojiData.emoji }));
    setShowEmojiPicker(false);
  };

  // 2. 修正後的上傳圖片 (確保觸發內容變更)
  const onImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !document) return;

    try {
      setIsUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${documentId}-${Date.now()}.${fileExt}`;
      const filePath = `content/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('covers') 
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('covers')
        .getPublicUrl(filePath);

      const imageTag = `\n![image](${publicUrl})\n`;
      const newContent = document.content + imageTag;

      // 這裡只更新本地，useEffect 會因為 content 改變而自動把新內容存上 Supabase
      dispatch(localUpdateDocument({ id: documentId, content: newContent }));
    } catch (err) {
      console.error("上傳失敗:", err);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // --- 狀態渲染判斷 ---

  if (status === 'loading') {
    return <div className="p-20 text-gray-400 animate-pulse">連線到雲端資料庫中...</div>;
  }

  if (!document && status === 'succeeded') {
    return (
      <div className="p-20 text-gray-500">
        <p>找不到這份筆記 🥲</p>
      </div>
    );
  }

return (
    <div className="relative min-h-screen bg-white">
      {/* 右上角工具列 */}
      <div className="fixed top-4 right-8 z-50 flex items-center gap-2">
        <button
          onClick={() => setIsPreview(!isPreview)}
          className="px-3 py-1.5 text-xs font-medium bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm transition"
        >
          {isPreview ? "編輯模式" : "預覽模式"}
        </button>
      </div>

      <div className="max-w-3xl mx-auto pt-24 px-12 group/editor min-h-screen pb-40">
        <div className="group/icon relative w-fit mb-4">
          <div 
            onClick={() => !isPreview && setShowEmojiPicker(!showEmojiPicker)}
            className={`text-7xl p-2 rounded-lg transition ${!isPreview ? 'cursor-pointer hover:bg-gray-100' : ''}`}
          >
            {document?.icon || "📄"}
          </div>
          
          {!isPreview && showEmojiPicker && (
            <div className="absolute z-[100] top-full left-0 mt-2 shadow-2xl">
              <EmojiPicker onEmojiClick={onEmojiClick} />
            </div>
          )}
        </div>
        {!isPreview ? (
          // 編輯模式：使用 Fragment (<>) 包裹多個元素
          <>
            <input
              className="text-4xl font-bold text-[#37352f] w-full border-none outline-none bg-transparent placeholder:text-gray-200 mb-8"
              value={document?.title || ""}
              onChange={onTitleChange}
              placeholder="無標題"
            />

            <div className="relative">
              <div className="absolute -left-12 top-1">
                <button 
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-1.5 hover:bg-gray-100 rounded text-gray-400 transition"
                >
                  <Plus size={20} />
                </button>

                {/* 下拉選單 */}
                {showMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                    <div className="absolute left-0 top-8 w-48 bg-white border border-gray-200 shadow-xl rounded-lg p-1 z-50 animate-in fade-in zoom-in duration-200">
                      <button 
                        onClick={() => {
                          fileInputRef.current?.click(); // 這裡會去觸發下方的隱藏 input
                          setShowMenu(false);
                        }}
                        className="w-full flex items-center gap-2 p-2 hover:bg-gray-100 rounded text-sm text-gray-700"
                      >
                        <ImageIcon size={16} /> 上傳圖片
                      </button>
                      <button 
                        onClick={() => {
                          setShowEmojiPicker(true);
                          setShowMenu(false);
                        }}
                        className="w-full flex items-center gap-2 p-2 hover:bg-gray-100 rounded text-sm text-gray-700"
                      >
                        <Smile size={16} /> 變更頁面圖示
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* --- 關鍵：把這段隱藏的 input 加在這裡 --- */}
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={onImageUpload} 
              />
              {/* ------------------------------------- */}

              <textarea
                ref={textareaRef}
                className="w-full text-lg text-[#37352f] border-none outline-none bg-transparent resize-none overflow-hidden placeholder:text-gray-200 leading-relaxed"
                value={document?.content || ""}
                onChange={(e) => {
                  onContentChange(e);
                  adjustHeight();
                }}
                placeholder="點擊左側 + 號插入圖片..."
              />
            </div>
          </>
        ) : (
          // 預覽模式：同樣需要一個父元素包裹
          <div className="animate-in fade-in duration-500">
            {/* 預覽模式也要顯示標題 */}
            <h1 className="text-4xl font-bold text-[#37352f] mb-8">
              {document?.title || "無標題"}
            </h1>
            
            <div className="prose prose-slate max-w-none">
              {document?.content.split('\n').map((line, i) => {
                if (line.trim().startsWith('![image]')) {
                  const url = line.match(/\((.*?)\)/)?.[1];
                  return url ? (
                    <div key={i} className="my-6">
                      <img src={url} alt="content" className="rounded-lg shadow-md border border-gray-100 max-w-full" />
                    </div>
                  ) : null;
                }
                if (line.trim() === "") return <br key={i} />;
                return <p key={i} className="text-[#37352f] leading-7">{line}</p>;
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );}