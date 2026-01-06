# PetrolyApp Station

A Next.js mobile-first application for fuel station management that consumes the PetroSave Station Controller API.

## Features

- **Station Selection**: Browse and select from available fuel stations
- **Pump & Nozzle Management**: View active pumps and nozzles with real-time status
- **Fueling Operations**: Support for Full Tank, Specific Volume (Liters), and Specific Amount (SAR)
- **Payment Processing**: Cash, Visa (POS), and Mada payment methods
- **Real-time Updates**: Live fueling progress tracking
- **Transaction Summary**: Detailed receipts with print functionality
- **PWA Support**: Installable on mobile devices

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Real-time**: Socket.io-client

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- PetroSave Station Controller API running (default: http://localhost:3000)

### Installation

1. Clone the repository and navigate to the station-app directory:

```bash
cd station-app
```

2. Install dependencies:

```bash
npm install
```

3. Create environment file:

```bash
cp .env.example .env.local
```

4. Update `.env.local` with your API URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

5. Start the development server:

```bash
npm run dev
```

6. Open [http://localhost:3001](http://localhost:3001) in your browser (or mobile device).

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication routes
│   │   └── login/         # Station selection & login
│   ├── (main)/            # Main app routes
│   │   ├── home/          # Pumps & nozzles dashboard
│   │   ├── order/         # Fueling type selection
│   │   ├── payment/       # Payment method selection
│   │   │   └── terminal/  # POS terminal simulation
│   │   ├── fueling/       # Fueling progress screen
│   │   ├── summary/       # Transaction summary
│   │   └── settings/      # App settings
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Splash screen
├── components/            # Reusable components
│   ├── layout/           # Header, BottomNav
│   └── ui/               # Button, Card, Input, etc.
├── hooks/                # Custom React hooks
├── lib/                  # Utilities
│   ├── api.ts           # API client
│   ├── socket.ts        # WebSocket client
│   └── utils.ts         # Helper functions
├── stores/              # Zustand stores
│   ├── auth.ts         # Authentication state
│   ├── order.ts        # Order management
│   └── pump.ts         # Pump & nozzle state
└── types/              # TypeScript types
    └── index.ts        # API & app types
```

## API Integration

This app consumes the PetroSave Station Controller API:

| Feature | Endpoints |
|---------|-----------|
| Authentication | `POST /employee/login`, `GET /employee/profile` |
| Stations | `GET /stations` |
| Pumps | `GET /pumps/list`, `GET /pumps/status` |
| Orders | `POST /orders`, `GET /orders/:id`, `POST /orders/:id/authorize` |
| Fueling | `POST /orders/:id/fueling/start`, `POST /orders/:id/fueling/end` |
| Payment | `POST /orders/:id/payment` |

## App Flow

1. **Splash Screen** → Shows logo, auto-redirects to login
2. **Station Selection** → Choose from available stations
3. **Home Dashboard** → View pumps and nozzles, tap to start transaction
4. **Fueling Type** → Select Full Tank, Liters, or Amount
5. **Payment** → Choose payment method (Cash/Visa/Mada)
6. **Terminal** → For card payments, simulates POS terminal
7. **Fueling Progress** → Real-time volume and amount display
8. **Summary** → Transaction details with print option

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## Deployment

The app can be deployed to:

- **Vercel**: Recommended for Next.js apps
- **Docker**: Use included Dockerfile
- **Static Export**: Run `npm run build` and serve the `out` directory

## License

Proprietary - PetroSave
