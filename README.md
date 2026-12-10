# Alguns momentos...

Diário pessoal para registrar momentos em que você sentiu saudade de alguém.

## Requisitos
- Node.js 20.19+ ou 22.12+
- npm

## Rodar localmente

```bash
npm install
npm run dev
```

Abra o endereço exibido no terminal (normalmente http://localhost:5173).

## Gerar versão de produção

```bash
npm run build
npm run preview
```

Os arquivos prontos para publicação ficam na pasta `dist`.

## Publicar gratuitamente no GitHub Pages

1. Crie um repositório no GitHub chamado `contador-saudades`.
2. Envie os arquivos deste projeto para o repositório (não envie `node_modules` nem `dist`).
3. No GitHub, abra **Settings → Pages**.
4. Em **Build and deployment**, selecione **GitHub Actions**.
5. Crie o arquivo `.github/workflows/deploy.yml` (se preferir, configuremos essa etapa juntos).

## Adicionar ao iPhone

Depois da publicação, abra o endereço do site no Safari:
1. Toque em Compartilhar.
2. Escolha **Adicionar à Tela de Início**.
3. Confirme em **Adicionar**.

## Sobre os dados

Os registros ficam no `localStorage` do navegador e neste dispositivo. Limpar os dados do Safari pode apagá-los. Use **Exportar** regularmente para baixar um backup JSON. O arquivo exportado contém os registros e pode ser aberto com um editor de texto.

O site não envia os registros para nenhum servidor. A publicação do site não sincroniza os dados entre dispositivos.
