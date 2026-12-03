'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('introDesktop',{setBusy:value=>ipcRenderer.send('intro:busy',value===true),checkUpdate:()=>ipcRenderer.invoke('intro:update'),saveMP4:(bytes,name)=>ipcRenderer.invoke('intro:mp4',bytes,name),onStatus:fn=>{ipcRenderer.on('intro:status',(_e,message)=>fn(String(message)));}});
