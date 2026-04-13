# 🌤️ Clima Dashboard

Dashboard meteorológico moderno com busca de clima para qualquer cidade do mundo, desenvolvido como dev challenge.

---

## ✨ Funcionalidades

- **Seleção em cascata** — escolha País → Estado → Cidade para buscar o clima de qualquer lugar do mundo
- **Card hero dinâmico** — gradiente de fundo que muda conforme a temperatura (frio, ameno, quente, muito quente)
- **Métricas em tempo real** — umidade, vento, visibilidade e sensação térmica
- **Previsão de 7 dias** — ícones do tempo + temperatura mín/máx por dia
- **Gráfico de área** — variação de temperatura nas últimas 24h
- **Skeleton loading** — em todos os componentes durante o carregamento

---

## 🛠️ Stack

| Tecnologia | Uso |
|---|---|
| [Next.js 16](https://nextjs.org) | Framework (App Router) |
| [React 19](https://react.dev) | Interface |
| [Tailwind CSS v4](https://tailwindcss.com) | Estilização |
| [Recharts](https://recharts.org) | Gráfico de temperatura |
| [lucide-react](https://lucide.dev) | Ícones |
| [Open-Meteo](https://open-meteo.com) | API de clima (gratuita, sem token) |
| [CountriesNow](https://countriesnow.space) | API de países, estados e cidades |

---

## 🚀 Como rodar localmente

```bash
# Clone o repositório
git clone https://github.com/LudVaz/clima-dashboard.git
cd clima-dashboard

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) no navegador.

---

## 🗂️ Estrutura do projeto

```
clima-dashboard/
├── app/
│   ├── api/
│   │   ├── clima/route.js        # Proxy → Open-Meteo forecast
│   │   └── locations/route.js    # Proxy → CountriesNow + geocoding
│   ├── page.tsx                  # Página principal
│   ├── layout.tsx
│   └── globals.css
└── components/
    ├── LocationSelector.jsx      # 3 selects em cascata (País/Estado/Cidade)
    ├── WeatherHero.jsx           # Card hero com gradiente dinâmico
    ├── WeatherMetrics.jsx        # Grid 2×2 de métricas
    ├── WeekForecast.jsx          # Previsão dos 7 dias
    └── TemperatureChart.jsx      # Gráfico de área (Recharts)
```

---

## 🌡️ Gradientes por temperatura

| Faixa | Gradiente |
|---|---|
| Abaixo de 15°C | Índigo → Roxo |
| 15°C – 25°C | Verde-azulado → Ciano |
| 25°C – 35°C | Laranja → Âmbar |
| Acima de 35°C | Vermelho → Laranja |

---

## 🔌 APIs utilizadas

Todas as APIs são **gratuitas e sem necessidade de token**.

- **Open-Meteo Forecast** — dados de clima atual, histórico de 24h e previsão de 7 dias
- **Open-Meteo Geocoding** — conversão de nome de cidade para coordenadas (lat/lon)
- **CountriesNow** — listagem de países, estados e cidades para a seleção em cascata

---

## 📦 Scripts

```bash
npm run dev      # Servidor de desenvolvimento
npm run build    # Build de produção
npm run start    # Inicia o build de produção
npm run lint     # Lint do código
```

---

Desenvolvido por [LudVaz](https://github.com/LudVaz)
