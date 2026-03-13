# 📱 Miplace WhatsApp Manager

Gerencia **5 WhatsApp Web** em uma única janela desktop, com sessões completamente isoladas por loja.

---

## ✅ Como funciona

- Cada loja tem sua própria **sessão independente** (cookies separados)
- Você escaneia o QR code **uma vez por loja** — fica salvo para sempre
- Troca de loja em **1 clique** na barra superior
- Funciona como 5 navegadores diferentes, mas numa janela só

---

## 🚀 Instalação

### Pré-requisito
Instale o [Node.js](https://nodejs.org) (versão 18 ou superior)

### Passos

```bash
# 1. Entre na pasta do projeto
cd whatsapp-manager

# 2. Instale as dependências
npm install

# 3. Inicie o app
npm start
```

---

## 🏪 Lojas configuradas

| # | Loja         | Cor      |
|---|--------------|----------|
| 1 | Honor        | 🟢 Verde  |
| 2 | Realme       | 🟠 Laranja|
| 3 | XV de Nov.   | 🔵 Azul   |
| 4 | Dom Pedro    | 🟣 Roxo   |
| 5 | Premium      | 🔴 Vermelho|

---

## ✏️ Personalizar nomes das lojas

Abra o arquivo `main.js` e edite o array `LOJAS` no topo:

```js
const LOJAS = [
  { id: 1, nome: 'Honor',      cor: '#25D366', icone: '🏪' },
  { id: 2, nome: 'Realme',     cor: '#FF6B35', icone: '🏬' },
  // ...
];
```

Também edite o mesmo array em `ui.html` (linha ~80).

---

## 💡 Dicas

- **Primeira vez:** escaneie o QR de cada loja, uma por vez
- **Sessões salvas** em `~/Library/Application Support/miplace-whatsapp-manager` (Mac) ou `%APPDATA%` (Windows)
- Para **apagar sessão** de uma loja, delete a pasta `loja-N` dentro do diretório acima

---

## 🛠 Construído com

- [Electron](https://electronjs.org) — framework desktop
- `BrowserView` com `partition` isolada por loja
- WhatsApp Web nativo (sem API não-oficial)
