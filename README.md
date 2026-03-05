# AI Resume Builder SaaS

A production-ready AI-powered resume builder platform that helps students, fresh graduates, and job seekers create professional, ATS-optimized resumes in minutes.

## Features

### Core Features
- **AI-Powered Resume Generation**: Leverage Groq API (llama3-70b-8192) to automatically generate and enhance resume content
- **ATS Score Analysis**: Real-time ATS (Applicant Tracking System) scoring with actionable improvement suggestions
- **Professional Templates**: Modern, classic, and creative resume templates with live preview
- **PDF Export**: Download resumes as high-quality, ATS-friendly PDFs
- **LinkedIn Summary Generator**: AI-generated LinkedIn summaries tailored to your profile
- **Cover Letter Generator**: Customized cover letters based on job descriptions
- **Resume Management**: Create, edit, delete, and organize multiple resumes
- **User Authentication**: Secure authentication via Manus OAuth
- **Responsive Design**: Mobile-friendly interface built with TailwindCSS

### Technical Features
- **Database**: MySQL database for storing user data, resumes, and subscriptions
- **Real-time Validation**: Form validation and error handling
- **Mock AI Responses**: Graceful fallback to mock responses if Groq API key is missing
- **Session Persistence**: Automatic session management and persistence
- **Type-Safe**: Full TypeScript support with end-to-end type safety via tRPC

## Tech Stack

### Frontend
- **React 19** with Hooks
- **TailwindCSS 4** for styling
- **tRPC** for type-safe API communication
- **Wouter** for lightweight routing
- **Lucide React** for icons
- **Sonner** for toast notifications

### Backend
- **Express.js** for HTTP server
- **tRPC** for RPC procedures
- **Drizzle ORM** for database management
- **MySQL** for data persistence
- **Groq API** for AI-powered features

### Infrastructure
- **Manus** for hosting and authentication
- **Vercel** ready for deployment

## Project Structure

```
ai-resume-builder/
├── client/                          # Frontend React application
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx            # Landing page with hero, features, pricing
│   │   │   ├── Dashboard.tsx       # Resume management dashboard
│   │   │   ├── Builder.tsx         # Resume builder form
│   │   │   ├── ResumePreview.tsx   # Resume preview with templates
│   │   │   └── NotFound.tsx        # 404 page
│   │   ├── components/             # Reusable UI components
│   │   ├── contexts/               # React contexts
│   │   ├── hooks/                  # Custom hooks
│   │   ├── lib/                    # Utilities and helpers
│   │   ├── App.tsx                 # Main app component with routing
│   │   ├── main.tsx                # Entry point
│   │   └── index.css               # Global styles
│   ├── public/                     # Static assets
│   └── index.html                  # HTML template
├── server/                          # Backend Node.js application
│   ├── routers.ts                  # tRPC procedure definitions
│   ├── db.ts                       # Database query helpers
│   ├── resume.test.ts              # Resume and AI endpoint tests
│   ├── credentials.test.ts         # Environment variable validation
│   ├── auth.logout.test.ts         # Authentication tests
│   └── _core/                      # Core server infrastructure
├── drizzle/                         # Database schema and migrations
│   ├── schema.ts                   # Table definitions
│   └── migrations/                 # SQL migration files
├── shared/                          # Shared types and constants
├── storage/                         # S3 file storage helpers
├── package.json                    # Dependencies and scripts
├── tsconfig.json                   # TypeScript configuration
├── tailwind.config.ts              # TailwindCSS configuration
├── drizzle.config.ts               # Drizzle ORM configuration
└── README.md                        # This file
```

## Getting Started

### Prerequisites
- Node.js 18+ and pnpm
- Supabase account (for database)
- Groq API key (for AI features)
- Environment variables configured

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-resume-builder
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file with:
   ```
   DATABASE_URL=your_mysql_connection_string
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   GROQ_API_KEY=your_groq_api_key
   JWT_SECRET=your_jwt_secret
   VITE_APP_ID=your_manus_app_id
   OAUTH_SERVER_URL=https://api.manus.im
   VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
   ```

4. **Run database migrations**
   ```bash
   pnpm drizzle-kit generate
   pnpm drizzle-kit migrate
   ```

5. **Start development server**
   ```bash
   pnpm dev
   ```

   The application will be available at `http://localhost:3000`

## Usage

### Creating a Resume

1. **Sign Up/Login**: Click "Sign In" on the landing page to authenticate
2. **Create Resume**: Click "Create New Resume" on the dashboard
3. **Fill Information**: Enter your personal details, education, experience, skills, and projects
4. **Choose Template**: Select from modern, classic, or creative templates
5. **Preview**: Click "Preview" to see your resume in real-time
6. **Save**: Click "Save Resume" to store your resume in the database
7. **Download**: Download as PDF (feature coming soon)

### AI Features

- **Generate Resume**: Use AI to enhance your resume content based on a job description
- **ATS Score**: Get a score (0-100) showing how ATS-friendly your resume is
- **LinkedIn Summary**: Generate a professional LinkedIn summary
- **Cover Letter**: Create a customized cover letter for a specific job

## API Routes

### Resume Management
- `POST /api/trpc/resume.create` - Create a new resume
- `GET /api/trpc/resume.list` - Get all resumes for current user
- `GET /api/trpc/resume.getById` - Get a specific resume
- `POST /api/trpc/resume.update` - Update a resume
- `POST /api/trpc/resume.delete` - Delete a resume
- `POST /api/trpc/resume.recordDownload` - Track resume downloads

### AI Endpoints
- `POST /api/trpc/ai.generateResume` - Generate resume content using AI
- `POST /api/trpc/ai.calculateAtsScore` - Calculate ATS score
- `POST /api/trpc/ai.generateLinkedInSummary` - Generate LinkedIn summary
- `POST /api/trpc/ai.generateCoverLetter` - Generate cover letter

### Authentication
- `GET /api/trpc/auth.me` - Get current user
- `POST /api/trpc/auth.logout` - Logout current user

### Subscriptions
- `GET /api/trpc/subscription.getFreePlan` - Get free plan details
- `GET /api/trpc/subscription.getUserSubscription` - Get user's current subscription
- `POST /api/trpc/subscription.createSubscription` - Create a subscription

## Database Schema

### Users Table
Stores user information and authentication details.

### Resumes Table
Stores resume metadata and content with support for multiple templates.

### Downloads Table
Tracks resume download events for analytics.

### Pricing Plans Table
Defines subscription tiers (free, pro).

### User Subscriptions Table
Tracks user's current subscription plan.

## Testing

Run the test suite:
```bash
pnpm test
```

Run tests in watch mode:
```bash
pnpm test --watch
```

Run specific test file:
```bash
pnpm test server/resume.test.ts
```

## Deployment

### Deploy to Vercel

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to https://vercel.com/new
   - Select your GitHub repository
   - Configure environment variables
   - Deploy

3. **Set Environment Variables in Vercel**
   - Add all required environment variables from `.env.local`
   - Ensure `DATABASE_URL` is set to your production database

### Deploy to Other Platforms

The application is compatible with any Node.js hosting platform:
- Railway
- Render
- Heroku
- AWS EC2
- DigitalOcean

## Configuration

### TailwindCSS
Customize colors and styles in `client/src/index.css` using CSS variables.

### Database
Configure MySQL connection in `drizzle.config.ts`.

### Groq API
Set `GROQ_API_KEY` to enable AI features. If not set, the app uses mock responses.

## Performance Optimizations

- **Code Splitting**: Automatic code splitting with Vite
- **Lazy Loading**: Components loaded on demand
- **Database Indexing**: Optimized queries with proper indexes
- **Caching**: Browser caching for static assets
- **API Optimization**: tRPC for efficient data transfer

## Security

- **Authentication**: Manus OAuth for secure user authentication
- **Session Management**: Secure session cookies with httpOnly flag
- **Input Validation**: Zod schema validation for all inputs
- **CORS**: Configured for secure cross-origin requests
- **Environment Variables**: Sensitive data stored in environment variables

## Roadmap

### Phase 1 (Current)
- [x] Core resume builder functionality
- [x] AI-powered resume generation
- [x] ATS scoring
- [x] Multiple templates
- [x] User authentication

### Phase 2 (Upcoming)
- [ ] PDF export with advanced formatting
- [ ] Cover letter templates
- [ ] LinkedIn integration
- [ ] Resume analytics and insights
- [ ] Team collaboration features

### Phase 3 (Future)
- [ ] Mobile app
- [ ] Video interview preparation
- [ ] Job matching algorithm
- [ ] Recruiter dashboard
- [ ] Advanced analytics

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@resumeai.com or open an issue on GitHub.

## Acknowledgments

- Groq API for AI capabilities
- TailwindCSS for styling
- tRPC for type-safe APIs
- Drizzle ORM for database management
- Manus for hosting and authentication

## Pricing

- **Free Plan**: 1 resume, basic templates, PDF download
- **Pro Plan**: ₹199/month - Unlimited resumes, premium templates, AI features, ATS scoring, cover letters

## Contact

- Website: https://resumeai.com
- Email: hello@resumeai.com
- Twitter: @resumeai
- LinkedIn: /company/resumeai

---

**Built with ❤️ for job seekers everywhere**
