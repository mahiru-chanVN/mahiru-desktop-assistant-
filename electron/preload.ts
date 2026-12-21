import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('mahiru', {
  system: () => ipcRenderer.invoke('system:stats') as Promise<{ cpu: number; memory: number; total: number }>,
})
