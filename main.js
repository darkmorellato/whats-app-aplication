const { app, BrowserWindow, BrowserView, ipcMain, session } = require('electron');
const path = require('path');

// Configuração das 5 lojas
const LOJAS = [
  { id: 1, nome: 'Kassouf',        cor: '#25D366', icone: '🏪' },
  { id: 2, nome: 'Realme',       cor: '#FF6B35', icone: '🏬' },
  { id: 3, nome: 'XV',   cor: '#4A90E2', icone: '🏢' },
  { id: 4, nome: 'Dom Pedro',    cor: '#9B59B6', icone: '🏦' },
  { id: 5, nome: 'Premium',      cor: '#E74C3C', icone: '⭐' },
];

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const ALTURA_TOPBAR = 60;
let mainWindow;
let views = [];
let viewAtiva = 0;

function criarJanela() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    backgroundColor: '#1a1a2e',
    titleBarStyle: 'hidden',
    trafficLightPosition: { x: 16, y: 20 },
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
    icon: path.join(__dirname, 'icon.ico'),
    title: 'Miplace — WhatsApp Manager',
  });

  mainWindow.loadFile('ui.html');

  mainWindow.webContents.on('did-finish-load', () => {
    criarViews();
    mostrarView(0);
  });

  mainWindow.on('resize', () => {
    redimensionarViewAtiva();
  });
}

function criarViews() {
  LOJAS.forEach((loja, index) => {
    // Cada view usa uma partição separada = sessão/cookies independentes
    const particao = `persist:loja-${loja.id}`;

    session.fromPartition(particao).setUserAgent(UA);

    const view = new BrowserView({
      webPreferences: {
        partition: particao,
        nodeIntegration: false,
        contextIsolation: true,
      },
    });

    mainWindow.addBrowserView(view);
    view.webContents.loadURL('https://web.whatsapp.com');

    // Evitar que links abram nova janela
    view.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

    views.push(view);
    view.setBounds({ x: 0, y: ALTURA_TOPBAR, width: 0, height: 0 }); // oculta inicialmente
  });
}

function mostrarView(index) {
  const bounds = mainWindow.getBounds();
  const largura = bounds.width;
  const altura = bounds.height;

  views.forEach((view, i) => {
    if (i === index) {
      view.setBounds({
        x: 0,
        y: ALTURA_TOPBAR,
        width: largura,
        height: altura - ALTURA_TOPBAR,
      });
      mainWindow.setTopBrowserView(view);
    } else {
      view.setBounds({ x: 0, y: ALTURA_TOPBAR, width: 0, height: 0 });
    }
  });

  viewAtiva = index;

  // Notifica a UI sobre qual aba está ativa
  mainWindow.webContents.send('aba-ativa', index);
}

function redimensionarViewAtiva() {
  if (!mainWindow) return;
  const bounds = mainWindow.getBounds();
  const view = views[viewAtiva];
  if (view) {
    view.setBounds({
      x: 0,
      y: ALTURA_TOPBAR,
      width: bounds.width,
      height: bounds.height - ALTURA_TOPBAR,
    });
  }
}

// IPC: trocar de aba
ipcMain.on('trocar-aba', (event, index) => {
  mostrarView(index);
});

// IPC: recarregar aba atual
ipcMain.on('recarregar', () => {
  views[viewAtiva]?.webContents.reload();
});

// IPC: voltar
ipcMain.on('voltar', () => {
  if (views[viewAtiva]?.webContents.canGoBack()) {
    views[viewAtiva].webContents.goBack();
  }
});

// IPC: obter dados das lojas
ipcMain.handle('get-lojas', () => LOJAS);

// IPC: fechar aplicação
ipcMain.on('fechar-app', () => app.quit());

// IPC: abrir QR code de uma loja em janela separada
ipcMain.on('abrir-qr', (_event, index) => {
  const loja = LOJAS[index];
  if (!loja) return;
  const particao = `persist:loja-${loja.id}`;

  session.fromPartition(particao).setUserAgent(UA);

  const qrWin = new BrowserWindow({
    width: 520,
    height: 700,
    title: `QR Code — ${loja.nome}`,
    autoHideMenuBar: true,
    backgroundColor: '#111b21',
    webPreferences: {
      partition: particao,
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  qrWin.loadURL('https://web.whatsapp.com');
  qrWin.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
});

app.whenReady().then(criarJanela);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) criarJanela();
});
