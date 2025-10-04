# ExpenseFlow - Modern Expense Management System

> A futuristic full-stack expense management application with AI-powered OCR, multi-level approval workflows, and real-time currency conversion.

## 🚀 Features

### Core Functionality
- **Smart Expense Tracking**: Submit, manage, and track expenses with ease
- **OCR Receipt Scanning**: Automatic extraction of expense data from receipts using Tesseract.js
- **Multi-Level Approval Workflows**: Configure complex approval hierarchies
  - Sequential approvals
  - Percentage-based approvals
  - Specific approver rules
  - Hybrid approval combinations
- **Multi-Currency Support**: Real-time currency conversion with automatic rate updates
- **Role-Based Access Control**: Admin, Manager, and Employee roles with specific permissions
- **Real-Time Notifications**: Instant updates on submissions, approvals, and rejections

### Premium UI/UX
- **Futuristic Design**: Glassmorphism effects with gradient accents
- **Smooth Animations**: Framer Motion powered scroll-triggered animations
- **Long-Scrolling Homepage**: 13 distinct scroll phases with engaging content
- **Premium Animated Footer**: 
  - Social media integration with staggered animations
  - Newsletter subscription
  - Scroll-to-top button
  - Multi-column navigation layout
- **Responsive Design**: Mobile-first approach with tablet and desktop optimizations
- **Dark Mode**: Beautiful dark theme with gradient accents

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14+ with TypeScript
- **Styling**: Tailwind CSS + Custom CSS
- **UI Components**: shadcn/ui + Custom components
- **Animations**: Framer Motion
- **Icons**: React Icons (HiIcons, FaIcons) + Lucide React
- **State Management**: React Context API + Zustand
- **Form Handling**: React Hook Form + Zod validation
- **HTTP Client**: Axios
- **OCR**: Tesseract.js

### Backend (Existing)
- **Runtime**: Node.js + Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Environment**: dotenv

## 📁 Project Structure

```
client/
├── src/
│   ├── app/                    # Next.js 14 App Router
│   │   ├── layout.tsx         # Root layout with Header & Footer
│   │   ├── page.tsx           # Homepage with 13 scroll phases
│   │   ├── auth/
│   │   │   ├── login/page.tsx # Login with facial recognition UI
│   │   │   └── signup/page.tsx
│   │   ├── dashboard/page.tsx # Main dashboard
│   │   ├── about/page.tsx
│   │   ├── features/page.tsx
│   │   ├── pricing/page.tsx
│   │   ├── blog/page.tsx
│   │   ├── contact/page.tsx
│   │   └── [additional pages...]
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx     # Sticky header with blur effect
│   │   │   └── Footer.tsx     # Premium animated footer
│   │   ├── sections/          # Homepage sections
│   │   │   ├── HeroSection.tsx
│   │   │   ├── FeaturesSection.tsx
│   │   │   └── StatsSection.tsx
│   │   ├── animations/        # Reusable animation components
│   │   │   ├── ScrollReveal.tsx
│   │   │   ├── FadeInUp.tsx
│   │   │   └── ParallaxSection.tsx
│   │   └── ui/                # shadcn/ui components
│   │
│   ├── hooks/                 # Custom React hooks
│   │   ├── useScrollAnimation.ts
│   │   ├── useIntersectionObserver.ts
│   │   ├── useAuth.ts
│   │   └── useNewsletter.ts
│   │
│   ├── lib/
│   │   ├── api.ts            # Axios API client
│   │   └── utils.ts          # Utility functions
│   │
│   ├── types/
│   │   └── index.ts          # TypeScript interfaces
│   │
│   └── styles/
│       └── globals.css       # Global styles & animations
│
├── public/                   # Static assets
├── .env.local               # Environment variables
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json

server/                       # Existing backend (unchanged)
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database (for backend)

### Installation

1. **Clone the repository**
```bash
cd d:\Projects\Expense-Management-Odoo
```

2. **Install Frontend Dependencies**
```bash
cd client
npm install
```

3. **Set up environment variables**

Create `.env.local` in the client directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_NAME=ExpenseFlow
NEXT_PUBLIC_ENABLE_ANIMATIONS=true
NEXT_PUBLIC_BRAND_COLOR_PRIMARY=#EF4444
NEXT_PUBLIC_BRAND_COLOR_SECONDARY=#F97316
NEXT_PUBLIC_CURRENCY_API=https://api.exchangerate-api.com/v4/latest
NEXT_PUBLIC_COUNTRIES_API=https://restcountries.com/v3.1/all?fields=name,currencies
```

4. **Run the development server**
```bash
# In the client directory
npm run dev
```

The frontend will be available at `http://localhost:3000`

5. **Run the backend (in separate terminal)**
```bash
cd server
npm install
npm start
```

The backend API will be available at `http://localhost:5000`

## 🎨 Key Pages & Features

### Homepage (`/`)
13 scroll phases including:
1. **Hero Section**: Animated background with CTA buttons
2. **Features Overview**: 6 key features with icons
3. **Interactive Demo**: Video/demo placeholder
4. **Statistics**: Animated counters
5. **Services**: Horizontal scrolling cards
6. **About Us**: Company story
7. **Testimonials**: Customer reviews
8. **Tech Stack**: Technology logos
9. **Pricing Plans**: 3-tier pricing
10. **FAQ**: Accordion questions
11. **Blog Preview**: Latest articles
12. **CTA Section**: Final call-to-action
13. **Footer**: Premium animated footer

### Authentication (`/auth/login`, `/auth/signup`)
- Email/password authentication
- **Facial Recognition UI** (camera interface - no backend storage)
- Social login buttons (Google, GitHub, Facebook)
- Glassmorphism design
- Animated backgrounds

### Dashboard (`/dashboard`)
- Role-specific views (Admin, Manager, Employee)
- Expense submission form
- OCR receipt scanning interface
- Approval workflow management
- Expense history and analytics
- Real-time notifications

### Footer Features
- **Brand Section**: Animated logo with social media icons
- **Navigation Columns**: Product, Company, Resources, Legal
- **Newsletter**: Email subscription form
- **Bottom Bar**: Copyright, language selector, contact
- **Scroll-to-Top**: Animated button with smooth scroll

## 🎯 API Integration

The frontend communicates with the backend via the `lib/api.ts` client:

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `GET /api/auth/me` - Get current user

### Expenses
- `GET /api/expenses` - List expenses
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `POST /api/expenses/:id/receipt` - Upload receipt
- `POST /api/ocr/process` - Process OCR

### Approvals
- `GET /api/approval-flows` - List approval flows
- `POST /api/approval-flows` - Create approval flow
- `POST /api/expenses/:id/approve` - Approve expense
- `POST /api/expenses/:id/reject` - Reject expense

### Utilities
- `POST /api/newsletter/subscribe` - Newsletter subscription
- `POST /api/contact/submit` - Contact form
- External: Currency rates & country data

## 🎨 Design System

### Colors
- **Primary**: `#EF4444` (Red-500) to `#F97316` (Orange-500)
- **Secondary**: `#F87171` (Red-400) to `#FB923C` (Orange-400)
- **Background**: Dark gradients (`#111827`, `#1F2937`)
- **Text**: White, Gray-300, Gray-400
- **Borders**: Gray-700

### Typography
- **Font Family**: Inter (sans-serif)
- **Headings**: Bold with gradient text
- **Body**: Regular weight, gray colors

### Animations
- **Scroll Reveal**: Elements fade in on scroll
- **Stagger**: Sequential animations with delay
- **Hover Effects**: Scale, shadow, color transitions
- **Blob Animation**: Floating background elements
- **Pulse**: Glowing effects

## 📱 Responsive Breakpoints

- **Mobile**: < 768px (1 column layouts)
- **Tablet**: 768px - 1024px (2 column layouts)
- **Desktop**: > 1024px (Multi-column layouts)
- **4K**: > 1920px (Max-width containers)

## 🔧 Development

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

### Adding New Pages

1. Create page in `src/app/[page-name]/page.tsx`
2. Add route to navigation in `Header.tsx`
3. Add link to footer if needed

### Custom Hooks

- `useScrollAnimation`: Track scroll position and progress
- `useIntersectionObserver`: Detect element visibility
- `useAuth`: Authentication state management
- `useNewsletter`: Newsletter subscription handling

## 🚀 Deployment

### Frontend (Vercel - Recommended)
```bash
npm run build
# Deploy to Vercel or similar platform
```

### Backend (Heroku/Railway)
Follow existing backend deployment process

## 📝 Environment Variables

### Required Frontend Variables
- `NEXT_PUBLIC_API_URL`: Backend API URL
- `NEXT_PUBLIC_SITE_NAME`: Application name
- `NEXT_PUBLIC_CURRENCY_API`: Currency conversion API
- `NEXT_PUBLIC_COUNTRIES_API`: Countries data API

## 🎯 Future Enhancements

- [ ] Real facial recognition backend integration
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] AI-powered expense categorization
- [ ] Multi-language support
- [ ] Dark/Light theme toggle persistence
- [ ] Export reports (PDF, Excel)
- [ ] Webhook notifications
- [ ] Bulk expense upload

## 📄 License

This project is proprietary software.

## 👥 Team

Made with ❤️ by the ExpenseFlow Development Team

## 🆘 Support

For support, email contact@expenseflow.com or visit our Help Center.

---

**Note**: The TypeScript/ESLint errors shown are expected until you run `npm install` in the client directory to install all dependencies.
