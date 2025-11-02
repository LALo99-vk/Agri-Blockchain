# 🌾 AgriSupplyChain - Web3 DApp

A comprehensive blockchain-based agricultural supply chain management system built with React, Ethereum smart contracts, and Node.js backend.

## 🚀 Features

### Frontend (React + Vite)
- **MetaMask Integration**: Seamless wallet connection with automatic role detection
- **Role-Based Dashboards**: Six unique dashboards for different stakeholders:
  - 👨‍🌾 **Farmer**: Create products and transfer to manufacturers
  - 🏭 **Manufacturer**: Process products and send to distributors  
  - 🚚 **Distributor**: Manage logistics and deliver to retailers
  - 🏬 **Retailer**: Manage inventory and sell to consumers
  - 🧑‍🤝‍🧑 **Consumer**: Track purchases and confirm deliveries
  - 👑 **Admin**: Register stakeholders and oversee the system

- **Product Tracking**: Real-time product journey visualization with QR codes
- **Responsive Design**: Beautiful glassmorphism UI with role-specific themes
- **Toast Notifications**: Real-time feedback for all blockchain transactions

### Backend (Node.js + Express)
- **Smart Contract Integration**: Full Ethers.js integration for blockchain communication
- **Event Listening**: Real-time monitoring of blockchain events
- **RESTful API**: Comprehensive endpoints for all contract interactions
- **Multi-Network Support**: Supports Sepolia testnet, mainnet, and local Ganache

## 🛠 Tech Stack

- **Frontend**: React, Vite, TypeScript, TailwindCSS, Framer Motion
- **Blockchain**: Ethers.js, MetaMask, Ethereum
- **Backend**: Node.js, Express.js, Ethers.js
- **State Management**: Zustand
- **UI Components**: Lucide React icons, React Hot Toast, QR Code generator

## 📖 Installation & Setup

**👋 New to this project?** 

👉 **See [INSTALLATION_GUIDE.md](./INSTALLATION_GUIDE.md)** for a comprehensive step-by-step installation guide perfect for sharing with clients.

The installation guide includes:
- ✅ Prerequisites and requirements
- ✅ Step-by-step installation instructions
- ✅ Environment configuration
- ✅ Smart contract deployment
- ✅ Troubleshooting common issues
- ✅ Verification checklist

**For developers:** See `COMPLETE_SETUP_GUIDE.md` for detailed development setup.

**Quick setup:** See `QUICK_START.md` for a 5-minute setup guide.

## 📦 Quick Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd agri-supply-chain-dapp
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd backend && npm install
   ```

3. **Set up environment variables**
   ```bash
   # In backend directory, copy .env.example to .env
   cp backend/.env.example backend/.env
   ```
   
   Fill in your environment variables:
   ```env
   INFURA_API_KEY=your_infura_api_key
   PRIVATE_KEY=your_private_key
   CONTRACT_ADDRESS=your_deployed_contract_address
   NETWORK=sepolia
   PORT=3001
   ```

4. **Deploy Smart Contract** (if not already deployed)
   - Deploy the `AgriSupplyChain.sol` contract to your chosen network
   - Update the `CONTRACT_ADDRESS` in backend/.env

5. **Start the development servers**
   ```bash
   npm run dev
   ```
   This will start both frontend (http://localhost:5173) and backend (http://localhost:3001) servers.

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/role/:address` | Get role of an address |
| POST | `/api/product/create` | Create new product |
| GET | `/api/product/:id` | Get product details |
| POST | `/api/transfer` | Transfer product between roles |
| POST | `/api/delivery/confirm` | Confirm product delivery |
| POST | `/api/stakeholder/register` | Register new stakeholder |
| GET | `/api/state/:id` | Get current product state |
| GET | `/api/events` | Get blockchain events |

## 🔐 Smart Contract Functions

The DApp interacts with these key smart contract functions:
- `registerStakeholder()` - Register new participants
- `createProduct()` - Create new agricultural products
- `transferToManufacturer()` - Move product to manufacturing stage
- `transferToDistributor()` - Move product to distribution
- `transferToRetailer()` - Move product to retail
- `sellToConsumer()` - Sell product to end consumer
- `confirmDelivery()` - Confirm final delivery
- `viewProduct()` - Get complete product information
- `myRole()` - Get current user's role

## 🎨 UI/UX Features

- **Role-Specific Themes**: Each dashboard has unique colors and styling
- **Glassmorphism Design**: Modern frosted glass effects throughout
- **Smooth Animations**: Framer Motion animations for enhanced user experience
- **Progressive Disclosure**: Clean interfaces that reveal information contextually
- **Mobile Responsive**: Optimized for all device sizes
- **Real-time Updates**: Live transaction status and confirmation feedback

## 🌐 Network Configuration

The application supports multiple Ethereum networks:
- **Sepolia Testnet** (recommended for testing)
- **Ethereum Mainnet** (production)
- **Local Ganache** (development)

## 🔧 Development

### Frontend Development
```bash
npm run dev:frontend
```

### Backend Development
```bash
npm run dev:backend
```

### Build for Production
```bash
npm run build
```

## 📱 Usage Flow

1. **Connect MetaMask wallet** on the landing page
2. **Automatic role detection** redirects to appropriate dashboard
3. **Farmers** create products and transfer to manufacturers
4. **Manufacturers** process and send to distributors
5. **Distributors** manage logistics and deliver to retailers
6. **Retailers** sell products to consumers
7. **Consumers** track purchases and confirm deliveries
8. **Admins** oversee the entire system and register new stakeholders

## 🎯 Product Tracking

- Enter any product ID in the tracker to see its complete journey
- Visual timeline shows current state and progress
- QR code generation for easy mobile tracking
- Real-time updates from the blockchain

## 🔮 Future Enhancements

- Database integration (MongoDB/Firebase) for enhanced data persistence
- Advanced analytics and reporting dashboards  
- Multi-language support
- Mobile app development
- Integration with IoT devices for automated updates
- Advanced search and filtering capabilities

## 📄 License

This project is licensed under the MIT License.

---

Built with ❤️ for transparent and trustworthy agricultural supply chains.