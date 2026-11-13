# Vercel Deployment Guide with Hostinger Custom Domains

## 📋 Overview

**Domains:**
- `estampingkp.site` → Frontend User (Public Verification)
- `online.estampingkp.site` → Frontend Admin (Admin Dashboard)
- `api.estampingkp.site` → Backend API

---

## 🚀 Part 1: Deploy to Vercel

### A. Deploy Frontend-User (Public Verification)

1. **Open Terminal and navigate to frontend-user:**
   ```bash
   cd /Users/yibe/Desktop/MyProjects/stamp-verification-system/frontend-user
   ```

2. **Install Vercel CLI (if not already installed):**
   ```bash
   npm install -g vercel
   ```

3. **Login to Vercel:**
   ```bash
   vercel login
   ```

4. **Deploy:**
   ```bash
   vercel --prod
   ```

5. **During deployment, answer:**
   - Set up and deploy? `Y`
   - Which scope? Select your account
   - Link to existing project? `N`
   - Project name? `estampingkp-user` (or any name)
   - Directory? `.` (current directory)
   - Override settings? `N`

6. **Note the Vercel URL** (e.g., `estampingkp-user.vercel.app`)

---

### B. Deploy Frontend-Admin (Admin Dashboard)

1. **Navigate to frontend-admin:**
   ```bash
   cd /Users/yibe/Desktop/MyProjects/stamp-verification-system/frontend-admin
   ```

2. **Deploy:**
   ```bash
   vercel --prod
   ```

3. **Answer prompts:**
   - Project name? `estampingkp-admin`
   - Directory? `.`
   - Override settings? `N`

4. **Note the Vercel URL** (e.g., `estampingkp-admin.vercel.app`)

---

### C. Deploy Backend API

1. **Navigate to backend:**
   ```bash
   cd /Users/yibe/Desktop/MyProjects/stamp-verification-system/backend
   ```

2. **Deploy:**
   ```bash
   vercel --prod
   ```

3. **Answer prompts:**
   - Project name? `estampingkp-api`
   - Directory? `.`
   - Override settings? `N`

4. **Add Environment Variables in Vercel Dashboard:**
   - Go to: https://vercel.com/dashboard
   - Select `estampingkp-api` project
   - Go to Settings → Environment Variables
   - Add these variables:
     ```
     PORT=5000
     JWT_SECRET=plgJjGzuKijd2F5b9RVWqtifVr0hT9dFUzhwwgwVAU6
     NODE_ENV=production
     MONGODB_URI=mongodb+srv://yibeltal_db_user:OqK6rlVLq6swfngt@stampverfication.v52uzcd.mongodb.net/stampverification?retryWrites=true&w=majority
     FRONTEND_URL=https://estampingkp.site
     ADMIN_URL=https://online.estampingkp.site
     ```

5. **Redeploy** to apply environment variables:
   ```bash
   vercel --prod
   ```

6. **Note the Vercel URL** (e.g., `estampingkp-api.vercel.app`)

---

## 🌐 Part 2: Connect Hostinger Domains to Vercel

### A. Add Custom Domain to Frontend-User

1. **In Vercel Dashboard:**
   - Go to your `estampingkp-user` project
   - Click **Settings** → **Domains**
   - Click **Add Domain**
   - Enter: `estampingkp.site`
   - Click **Add**

2. **Vercel will show DNS records** you need to add. Note them down:
   ```
   Type: A
   Name: @
   Value: 76.76.21.21

   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

---

### B. Add Custom Domain to Frontend-Admin

1. **In Vercel Dashboard:**
   - Go to your `estampingkp-admin` project
   - Click **Settings** → **Domains**
   - Click **Add Domain**
   - Enter: `online.estampingkp.site`
   - Click **Add**

2. **Vercel will show DNS records:**
   ```
   Type: CNAME
   Name: online
   Value: cname.vercel-dns.com
   ```

---

### C. Add Custom Domain to Backend API

1. **In Vercel Dashboard:**
   - Go to your `estampingkp-api` project
   - Click **Settings** → **Domains**
   - Click **Add Domain**
   - Enter: `api.estampingkp.site`
   - Click **Add**

2. **Vercel will show DNS records:**
   ```
   Type: CNAME
   Name: api
   Value: cname.vercel-dns.com
   ```

---

## 🔧 Part 3: Configure DNS in Hostinger

1. **Login to Hostinger:**
   - Go to: https://hpanel.hostinger.com
   - Login with your credentials

2. **Navigate to DNS Settings:**
   - Click on **Domains**
   - Select `estampingkp.site`
   - Click **DNS / Nameservers**

3. **Add DNS Records for Main Domain (estampingkp.site):**

   **Delete existing A records if any, then add:**
   
   | Type  | Name | Value/Points to       | TTL  |
   |-------|------|-----------------------|------|
   | A     | @    | 76.76.21.21          | 3600 |
   | CNAME | www  | cname.vercel-dns.com | 3600 |

4. **Add DNS Record for Admin Subdomain (online.estampingkp.site):**

   | Type  | Name   | Value/Points to       | TTL  |
   |-------|--------|-----------------------|------|
   | CNAME | online | cname.vercel-dns.com | 3600 |

5. **Add DNS Record for API Subdomain (api.estampingkp.site):**

   | Type  | Name | Value/Points to       | TTL  |
   |-------|------|-----------------------|------|
   | CNAME | api  | cname.vercel-dns.com | 3600 |

6. **Save Changes**

---

## ⏰ Part 4: Wait for DNS Propagation

- DNS changes can take **5 minutes to 48 hours** to propagate
- Usually takes **15-30 minutes**
- Check status: https://www.whatsmydns.net

---

## ✅ Part 5: Verify Deployment

After DNS propagation, test these URLs:

1. **Main Site (Public Verification):**
   - https://estampingkp.site
   - Should show the verification page

2. **Admin Dashboard:**
   - https://online.estampingkp.site
   - Should show login page

3. **API Health Check:**
   - https://api.estampingkp.site/api/health
   - Should return: `{"status":"OK","message":"Server is running"}`

---

## 🔒 Part 6: SSL Certificates

Vercel automatically provisions SSL certificates for custom domains:
- No action needed
- Certificates auto-renew
- HTTPS is enforced by default

---

## 🔄 Part 7: Update Environment Variables (If Needed)

If you need to update API URLs after deployment:

### Frontend-User:
```bash
cd frontend-user
# Create .env.production
echo "REACT_APP_API_URL=https://api.estampingkp.site/api" > .env.production
vercel --prod
```

### Frontend-Admin:
```bash
cd frontend-admin
# Create .env.production
echo "REACT_APP_API_URL=https://api.estampingkp.site/api" > .env.production
echo "REACT_APP_VERIFY_URL=https://estampingkp.site" >> .env.production
vercel --prod
```

---

## 📝 Quick Reference

**Your Deployed URLs:**
- Public Site: https://estampingkp.site
- Admin Portal: https://online.estampingkp.site
- API: https://api.estampingkp.site

**Vercel Dashboard:**
- https://vercel.com/dashboard

**DNS Management:**
- https://hpanel.hostinger.com

---

## 🚨 Troubleshooting

### Issue: "Domain not verified"
**Solution:** Wait 15-30 minutes for DNS propagation, then click "Refresh" in Vercel dashboard

### Issue: "404 Not Found" on routes
**Solution:** Ensure `vercel.json` has proper rewrites (already configured)

### Issue: API CORS errors
**Solution:** Backend already configured to allow all origins. If issues persist, check backend logs in Vercel.

### Issue: "Cannot connect to database"
**Solution:** Verify MongoDB connection string in Vercel environment variables

---

## 🎉 That's It!

Your stamp verification system is now live with:
- ✅ Custom domain from Hostinger
- ✅ Subdomain for admin
- ✅ Secure HTTPS
- ✅ Auto-scaling on Vercel
- ✅ Global CDN

**Support:** If you encounter issues, check Vercel logs or contact me.
