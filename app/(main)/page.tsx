'use client'

export default function HomePage() {
  return (
    // 使用 min-h-screen 確保佔滿全高，並用 flex 垂直居中
    <div className="flex flex-col items-center justify-center h-full text-center px-10 pb-20">
      <div className="text-8xl mb-6 animate-bounce">👋</div>
      <h1 className="text-4xl font-bold text-[#37352f] mb-4">
        歡迎使用 Minition
      </h1>
      <p className="text-gray-500 max-w-sm text-lg leading-relaxed mb-8">
        這是一個專為靈感而生的空間。在左側點擊「新增頁面」來開始記錄，或選擇一個現有的頁面。
      </p>
      
      {/* 解決你的第二個問題：增加一個顯眼的按鈕 */}
      <button 
        onClick={() => {
          // 這裡我們模擬點擊左下角的「新增頁面」
          const plusButton = document.querySelector('button[id="sidebar-add-btn"]') as HTMLButtonElement;
          plusButton?.click();
        }}
        className="px-6 py-2 bg-[#37352f] text-white rounded-md hover:bg-black transition shadow-sm font-medium"
      >
        建立第一筆筆記
      </button>
    </div>
  );
}