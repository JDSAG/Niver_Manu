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
- Google Forms incorporado para confirmação de presença
- Google Sheets para armazenar e acompanhar as respostas
- Hospedagem estática planejada na Netlify

Não utiliza React, Vite, bundler, Apps Script ou backend próprio.

## Estrutura

```
Niver_Manu/
├── index.html
├── assets/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── main.js
│       ├── envelope.js
│       └── presents.js
├── .gitignore
└── README.md
```

## Desenvolvimento local

Como o projeto usa módulos JavaScript, execute-o por um servidor HTTP local. Uma opção simples é a extensão **Live Server** do VS Code. Não abra o arquivo diretamente pelo protocolo `file://`.

## Confirmação de presença

A seção **Confirmar presença** incorpora o Google Forms:

[MANU 3.0 — Confirmação de presença](https://forms.gle/GiNrfZpAq4XgewuK7)

Há também um link alternativo para abrir o formulário em outra aba, caso o navegador não consiga exibi-lo dentro do convite.

As respostas devem ser vinculadas ao Google Sheets pelo próprio Google Forms, em **Respostas → Vincular ao Planilhas Google**. O formulário e a planilha podem ser compartilhados com a Manu separadamente, concedendo a ela acesso de colaboradora/editora.

O site não precisa de endpoint, credenciais ou código de backend para receber as respostas.

## Publicação

O projeto pode ser publicado como site estático na Netlify, apontando para a raiz do repositório. Não há etapa de build.
