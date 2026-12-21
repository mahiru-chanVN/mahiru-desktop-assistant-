"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("mahiru", {
  system: () => electron.ipcRenderer.invoke("system:stats")
});
