# MANU 3.0 — A BAGACEIRA CONTINUA! 🦋

Convite digital de aniversário da Emanuela Gomez (Manu).

## Evento

- **Data:** 12 de janeiro de 2027 (terça-feira)
- **Horário:** 19h
- **Local:** Brayan Burger – Unidade Jóquei
- **Endereço informado:** Avenida Lineu Machado, 330 – Jóquei Clube, Fortaleza – CE.
- **Mapa:** [Abrir localização no Google Maps](https://www.google.com/maps/search/?api=1&query=Brayan+Burger+Unidade+J%C3%B3quei%2C+Avenida+Lineu+Machado%2C+330%2C+Fortaleza%2C+CE)

## Sobre o projeto

Convite digital responsivo, com identidade visual escura em tons de roxo e lilás, envelope interativo, detalhes de borboletas, sugestões de presentes e confirmação de presença.

## Tecnologias

- HTML semântico
- CSS responsivo e animações
- JavaScript puro com ES Modules
- Google Apps Script + Google Sheets para confirmação de presença
- Hospedagem estática planejada na Netlify

Não utiliza React, Vite, bundler ou backend próprio.

## Estrutura

```
Niver_Manu/
├── index.html
├── assets/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── config.js
│       ├── main.js
│       ├── envelope.js
│       ├── presents.js
│       └── rsvp.js
├── .gitignore
└── README.md
```

## Desenvolvimento local

Como o projeto usa módulos JavaScript, execute-o por um servidor HTTP local. Uma opção simples é a extensão **Live Server** do VS Code. Não abra o arquivo diretamente pelo protocolo `file://`.

## Confirmação de presença

O formulário envia apenas o nome do convidado para um endpoint público do Google Apps Script. Após publicar o Apps Script como Web App, configure a URL em:

`assets/js/config.js`

A planilha deve registrar o nome e a data/hora do envio. O endpoint deve validar e limitar os dados recebidos; a URL pública não é um segredo.

## Publicação

O projeto pode ser publicado como site estático na Netlify, apontando para a raiz do repositório. Não há etapa de build.
