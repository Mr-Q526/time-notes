const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    diary: {
        save: (date, data) => ipcRenderer.invoke('diary:save', date, data),
        load: (date) => ipcRenderer.invoke('diary:load', date),
        list: () => ipcRenderer.invoke('diary:list')
    },
    scrapbook: {
        save: (pageId, data) => ipcRenderer.invoke('scrapbook:save', pageId, data),
        load: (pageId) => ipcRenderer.invoke('scrapbook:load', pageId),
        list: () => ipcRenderer.invoke('scrapbook:list'),
        delete: (pageId) => ipcRenderer.invoke('scrapbook:delete', pageId)
    },
    stickers: {
        import: () => ipcRenderer.invoke('stickers:import'),
        list: () => ipcRenderer.invoke('stickers:list'),
        delete: (filename) => ipcRenderer.invoke('stickers:delete', filename)
    },
    settings: {
        getDataPath: () => ipcRenderer.invoke('settings:getDataPath'),
        openDataDir: () => ipcRenderer.invoke('settings:openDataDir'),
        changeDataDir: () => ipcRenderer.invoke('settings:changeDataDir')
    },
    updater: {
        onUpdateStatus: (callback) => ipcRenderer.on('update-status', (_, data) => callback(data)),
        installUpdate: () => ipcRenderer.invoke('updater:install')
    }
});
