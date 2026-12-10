const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("spirtVoice", {
  platform: process.platform,
  appName: "SpirtVoice"
});