import { configureStore } from '@reduxjs/toolkit'
import documentReducer from './features/documentSlice'

export const makeStore = () => {
  return configureStore({
    reducer: {
      documents: documentReducer,
    },
  })
}

// 這些型別定義非常重要，它們會自動推導出你金庫裡的所有資料結構
export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']