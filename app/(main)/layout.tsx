'use client'
import React from "react";
import { useState, useEffect } from "react";
import { useAppSelector, useAppDispatch } from "@/lib/hooks";
import { useRouter, usePathname } from "next/navigation";
import { fetchDocuments, syncDocument, removeDocument } from "@/lib/features/documentSlice";
import { LogOut, Plus, Search, Settings, Trash2, X } from "lucide-react"; // 補上 X
import Link from "next/link";
import ConfirmModal from "@/components/ConfirmModal";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const documents = useAppSelector((state) => state.documents.items);
  
  // 狀態初始化
  const [userEmail, setUserEmail] = useState("My Workspace");
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState(""); // 新增搜尋字串狀態

  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  const closeModal = () => setModalConfig(prev => ({ ...prev, isOpen: false }));

  const handleLogoutClick = () => {
    setModalConfig({
      isOpen: true,
      title: "登出 Minition",
      message: "您確定要登出目前的帳號嗎？登出後需重新輸入信箱登入。",
      onConfirm: () => {
        localStorage.removeItem("minition_user");
        router.push("/login");
        closeModal();
      }
    });
  };

  const handleDeleteClick = (docId: string) => {
    setModalConfig({
      isOpen: true,
      title: "刪除頁面",
      message: "這項操作無法撤銷。該頁面及其所有內容將從雲端永久刪除。",
      onConfirm: () => {
        dispatch(removeDocument(docId));
        if (pathname === `/documents/${docId}`) {
          router.push("/");
        }
        closeModal();
      }
    });
  };

  useEffect(() => {
    const handle = requestAnimationFrame(() => {
      setMounted(true);
      const userJson = localStorage.getItem("minition_user");
      if (!userJson) {
        router.push("/login");
      } else {
        const user = JSON.parse(userJson);
        setUserEmail(user.email);
        console.log("正在抓取筆記，Email:", user.email);
        dispatch(fetchDocuments(user.email));
      }
    });
    return () => cancelAnimationFrame(handle);
  }, [dispatch, router]);

  const handleCreate = () => {
    const id = crypto.randomUUID();
    const newDoc = {
      id,
      title: "無標題",
      content: "",
      user_email: userEmail,
    };
    dispatch(syncDocument(newDoc));
    router.push(`/documents/${id}`);
  };

  // --- 搜尋過濾邏輯 ---
  const filteredDocuments = documents.filter((doc) => {
    const searchLower = searchTerm.toLowerCase();
    const titleMatch = doc.title?.toLowerCase().includes(searchLower);
    const contentMatch = doc.content?.toLowerCase().includes(searchLower);
    return titleMatch || contentMatch;
  });

  return (
    <div className="flex h-screen bg-white">
      <ConfirmModal 
        isOpen={modalConfig.isOpen}
        title={modalConfig.title}
        message={modalConfig.message}
        onConfirm={modalConfig.onConfirm}
        onCancel={closeModal}
      />
      {/* 側邊欄 */}
      <aside className="w-64 bg-[#fbfbfa] border-r flex flex-col">
        {/* 頂部：用戶資訊 */}
        <div className="p-3 flex items-center justify-between group/user min-h-[52px]">
          <div className="text-sm font-medium truncate flex items-center gap-2">
            <span className="bg-orange-100 text-orange-700 w-6 h-6 flex items-center justify-center rounded text-[10px] shrink-0">
              {mounted ? userEmail[0]?.toUpperCase() : "M"}
            </span>
            <span className="truncate w-32 text-[#37352f]">
              {mounted ? userEmail : "My Workspace"}
            </span>
          </div>
          
          {mounted && (
            <button 
              onClick={handleLogoutClick}
              className="opacity-0 group-hover/user:opacity-100 p-1.5 hover:bg-gray-200 rounded text-gray-500 transition-all"
            >
              <LogOut size={14} />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-2 mt-4 space-y-0.5">
          {/* 搜尋輸入框 */}
          <div className="px-1 py-1">
            <div className="relative flex items-center group">
              <Search 
                size={16} 
                className={`absolute left-2 transition-colors ${searchTerm ? "text-blue-500" : "text-gray-400"}`} 
              />
              <input
                type="text"
                placeholder="搜尋標題或內容..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-8 py-1.5 text-sm bg-gray-200/50 hover:bg-gray-200 border-none rounded-md outline-none focus:bg-white focus:ring-1 focus:ring-gray-300 transition-all"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2 text-gray-400 hover:text-gray-600 p-0.5"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 p-2 hover:bg-gray-200 rounded text-sm text-gray-600 cursor-pointer transition">
            <Settings size={16} /> 設定
          </div>

          <div className="mt-6 mb-2 px-2 text-[11px] font-bold text-gray-400 uppercase tracking-widest">
            我的頁面
          </div>

          {/* 渲染過濾後的清單 */}
          {filteredDocuments.length > 0 ? (
            filteredDocuments.map((doc) => (
              <div key={doc.id} className="group relative">
                <Link 
                  href={`/documents/${doc.id}`}
                  className={`flex items-center gap-2 p-2 rounded text-sm transition pr-10 ${
                    pathname === `/documents/${doc.id}` ? "bg-gray-200 text-black font-medium" : "hover:bg-gray-100 text-gray-600"
                  }`}
                >
                  <span className="mr-2 text-lg">
                    {doc.icon || "📄"}
                  </span>
                  <span className="truncate">{doc.title || "無標題"}</span>
                </Link>

                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDeleteClick(doc.id); // 呼叫美化後的 Modal
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 opacity-0 group-hover:opacity-100 hover:bg-gray-300 rounded text-gray-500 transition"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          ) : (
            <div className="px-3 py-4 text-xs text-gray-400 italic">
              {searchTerm ? "找不到匹配結果" : "尚無頁面"}
            </div>
          )}
        </div>

        {/* 底部新增按鈕 */}
        <button 
          onClick={handleCreate}
          className="p-4 border-t text-sm text-gray-500 hover:bg-gray-200 flex items-center gap-2 transition w-full mt-auto"
        >
          <Plus size={16} /> 新增頁面
        </button>
      </aside>

      {/* 右側內容區 */}
      <main className="flex-1 overflow-y-auto bg-white">
        {children}
      </main>
    </div>
  );
}