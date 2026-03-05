# Deployment Guide - AI Resume Builder SaaS

This guide covers deploying the AI Resume Builder to various platforms.

## Prerequisites

Before deploying, ensure you have:

1. **GitHub Repository**: Push your code to GitHub
2. **Environment Variables**: Prepare all required environment variables
3. **Database**: Set up a MySQL database (cloud-hosted recommended)
4. **Groq API Key**: Obtain from https://console.groq.com
5. **Manus OAuth**: Configure OAuth credentials

## Environment Variables Required

```env
# Database
DATABASE_URL=mysql://user:password@host:port/database

# Supabase (if using)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxx

# Groq API
GROQ_API_KEY=gsk_xxxxx

# Authentication
JWT_SECRET=your_jwt_secret_key
VITE_APP_ID=your_manus_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
OWNER_OPEN_ID=your_owner_open_id
OWNER_NAME=Your Name

# Analytics (Optional)
VITE_ANALYTICS_ENDPOINT=your_analytics_endpoint
VITE_ANALYTICS_WEBSITE_ID=your_website_id

# API Keys
VITE_FRONTEND_FORGE_API_KEY=your_frontend_api_key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your_backend_api_key
BUILT_IN_FORGE_API_URL=https://api.manus.im
```

## Deployment Options

### Option 1: Vercel (Recommended)

Vercel is the easiest option for Next.js-like applications.

#### Steps:

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to https://vercel.com/new
   - Select "Import Git Repository"
   - Choose your GitHub repository
   - Click "Import"

3. **Configure Project**
   - Set Framework: "Other"
   - Set Build Command: `pnpm build`
   - Set Start Command: `pnpm start`
   - Set Output Directory: `dist`

4. **Add Environment Variables**
   - Go to Settings → Environment Variables
   - Add all required variables from the list above
   - Make sure to add both development and production variables

5. **Deploy**
   - Click "Deploy"
   - Wait for deployment to complete
   - Your app will be available at `https://your-project.vercel.app`

#### Vercel Configuration (vercel.json)

Create `vercel.json` in the root directory:

```json
{
  "buildCommand": "pnpm build",
  "devCommand": "pnpm dev",
  "installCommand": "pnpm install",
  "framework": "other",
  "outputDirectory": "dist",
  "env": {
    "DATABASE_URL": "@database_url",
    "GROQ_API_KEY": "@groq_api_key",
    "JWT_SECRET": "@jwt_secret"
  }
}
```

### Option 2: Railway

Railway is another excellent option for full-stack applications.

#### Steps:

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Add MySQL Database**
   - Click "Add Service"
   - Select "MySQL"
   - Railway will create a database and provide `DATABASE_URL`

4. **Configure Environment Variables**
   - Go to Variables tab
   - Add all required environment variables
   - Railway will automatically set `DATABASE_URL` from the MySQL service

5. **Configure Build Settings**
   - Set Build Command: `pnpm build`
   - Set Start Command: `pnpm start`

6. **Deploy**
   - Railway will automatically deploy on push to main branch

### Option 3: Render

Render offers simple deployment with automatic SSL.

#### Steps:

1. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub

2. **Create New Web Service**
   - Click "New +"
   - Select "Web Service"
   - Connect your GitHub repository

3. **Configure Service**
   - Name: `ai-resume-builder`
   - Environment: `Node`
   - Build Command: `pnpm build`
   - Start Command: `pnpm start`
   - Plan: Select appropriate tier

4. **Add Environment Variables**
   - Go to Environment tab
   - Add all required variables

5. **Add Database**
   - Create a separate MySQL database service
   - Add `DATABASE_URL` to web service environment

6. **Deploy**
   - Click "Create Web Service"
   - Render will deploy automatically

### Option 4: Self-Hosted (AWS EC2, DigitalOcean, etc.)

For complete control, deploy to your own server.

#### Prerequisites:
- Ubuntu 20.04+ server
- Node.js 18+ installed
- MySQL database
- Domain name (optional)
- SSL certificate (recommended)

#### Steps:

1. **SSH into Server**
   ```bash
   ssh ubuntu@your-server-ip
   ```

2. **Install Dependencies**
   ```bash
   curl -fsSL https://get.pnpm.io/install.sh | sh -
   source ~/.bashrc
   pnpm install -g pm2
   ```

3. **Clone Repository**
   ```bash
   cd /home/ubuntu
   git clone https://github.com/yourusername/ai-resume-builder.git
   cd ai-resume-builder
   ```

4. **Install Project Dependencies**
   ```bash
   pnpm install
   ```

5. **Set Environment Variables**
   ```bash
   nano .env.production
   # Add all required environment variables
   ```

6. **Build Project**
   ```bash
   pnpm build
   ```

7. **Start with PM2**
   ```bash
   pm2 start "pnpm start" --name "resume-builder"
   pm2 save
   pm2 startup
   ```

8. **Configure Nginx (Optional)**
   ```bash
   sudo apt-get install nginx
   sudo nano /etc/nginx/sites-available/default
   ```

   Add:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

9. **Enable SSL with Let's Encrypt**
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

## Database Setup

### MySQL Setup

1. **Create Database**
   ```sql
   CREATE DATABASE resume_builder;
   CREATE USER 'resume_user'@'localhost' IDENTIFIED BY 'secure_password';
   GRANT ALL PRIVILEGES ON resume_builder.* TO 'resume_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

2. **Run Migrations**
   ```bash
   pnpm drizzle-kit migrate
   ```

3. **Verify Tables**
   ```sql
   USE resume_builder;
   SHOW TABLES;
   ```

## Post-Deployment Checklist

- [ ] Verify environment variables are set correctly
- [ ] Test user authentication flow
- [ ] Create a test resume
- [ ] Test AI features (resume generation, ATS score)
- [ ] Test PDF download
- [ ] Verify email notifications (if configured)
- [ ] Check database backups are configured
- [ ] Set up monitoring and logging
- [ ] Configure error tracking (Sentry, etc.)
- [ ] Test on mobile devices
- [ ] Verify SSL certificate is valid
- [ ] Set up CI/CD pipeline

## Monitoring and Maintenance

### Logs
- Check application logs regularly
- Set up log aggregation (e.g., Papertrail, DataDog)
- Monitor error rates and performance

### Database
- Regular backups (daily recommended)
- Monitor database size and performance
- Optimize slow queries

### Updates
- Keep dependencies updated
- Monitor security advisories
- Test updates in staging before production

## Troubleshooting

### Build Fails
- Check Node.js version compatibility
- Verify all environment variables are set
- Check for missing dependencies: `pnpm install`

### Database Connection Issues
- Verify `DATABASE_URL` is correct
- Check database server is running
- Verify network connectivity
- Check firewall rules

### AI Features Not Working
- Verify `GROQ_API_KEY` is set
- Check Groq API quota and limits
- Review error logs for API responses

### Authentication Issues
- Verify OAuth credentials are correct
- Check callback URLs match configuration
- Clear browser cookies and try again

## Performance Optimization

1. **Enable Caching**
   - Configure Redis for session storage
   - Add CDN for static assets

2. **Database Optimization**
   - Add indexes on frequently queried columns
   - Archive old data
   - Optimize slow queries

3. **API Optimization**
   - Implement request caching
   - Add rate limiting
   - Compress responses

## Security Hardening

1. **HTTPS Only**
   - Redirect HTTP to HTTPS
   - Set HSTS headers

2. **Rate Limiting**
   - Implement rate limiting on API endpoints
   - Protect against brute force attacks

3. **Input Validation**
   - Validate all user inputs
   - Sanitize data before database storage

4. **Secrets Management**
   - Use environment variables for secrets
   - Rotate secrets regularly
   - Never commit secrets to repository

## Support and Resources

- GitHub Issues: Report bugs and request features
- Documentation: See README.md for detailed documentation
- Email: support@resumeai.com
- Discord: Join our community server

## Rollback Procedure

If deployment causes issues:

1. **Identify the Problem**
   - Check logs for error messages
   - Test locally to reproduce issue

2. **Rollback**
   - Revert to previous commit: `git revert <commit-hash>`
   - Redeploy: `git push origin main`

3. **Fix and Redeploy**
   - Fix the issue locally
   - Test thoroughly
   - Deploy again

---

**Happy Deploying! 🚀**
