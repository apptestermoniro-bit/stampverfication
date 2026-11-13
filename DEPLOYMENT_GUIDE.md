# Vercel Deployment Guide - Frontend Only

## 📋 Overview

**Your Setup:**
- Backend API: Already deployed on Render → `https://stamp-verification-system.onrender.com`
- Frontend User: Deploy to Vercel → `estampingkp.site`
- Frontend Admin: Deploy to Vercel → `online.estampingkp.site`

---

## 🚀 Step 1: Deploy Frontend-User to Vercel

### A. Install Vercel CLI (if not installed)

```bash
npm install -g vercel
```

### B. Login to Vercel

```bash
vercel login
```

Follow the prompts to authenticate with your Vercel account.

### C. Deploy Frontend-User

1. **Navigate to frontend-user directory:**
   ```bash
   cd /Users/yibe/Desktop/MyProjects/stamp-verification-system/frontend-user
   ```

2. **Deploy to Vercel:**
   ```bash
   vercel --prod
   ```

3. **Answer the prompts:**
   - **Set up and deploy?** → `Y`
   - **Which scope?** → Select your account
   - **Link to existing project?** → `N`
   - **Project name?** → `estampingkp-public` (or any name you prefer)
   - **In which directory is your code located?** → `./` (press Enter)
   - **Want to override the settings?** → `N`

4. **Wait for deployment to complete**

5. **Note down the Vercel URL** (e.g., `estampingkp-public.vercel.app`)

---

## 🚀 Step 2: Deploy Frontend-Admin to Vercel

### A. Deploy Frontend-Admin

1. **Navigate to frontend-admin directory:**
   ```bash
   cd /Users/yibe/Desktop/MyProjects/stamp-verification-system/frontend-admin
   ```

2. **Deploy to Vercel:**
   ```bash
   vercel --prod
   ```

3. **Answer the prompts:**
   - **Set up and deploy?** → `Y`
   - **Link to existing project?** → `N`
   - **Project name?** → `estampingkp-admin`
   - **Directory?** → `./`
   - **Override settings?** → `N`

4. **Wait for deployment to complete**

5. **Note down the Vercel URL** (e.g., `estampingkp-admin.vercel.app`)

---

## 🌐 Step 3: Add Custom Domains in Vercel

### A. Add Main Domain (estampingkp.site)

1. **Go to Vercel Dashboard:**
   - Visit: https://vercel.com/dashboard
   - Select the `estampingkp-public` project

2. **Add Custom Domain:**
   - Click **Settings** → **Domains**
   - Click **Add Domain**
   - Enter: `estampingkp.site`
   - Click **Add**

3. **Vercel will show DNS configuration:**
   - Note down the records (usually looks like this):
   ```
   Type: A
   Name: @
   Value: 76.76.21.21
   
   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

4. **Add www variant:**
   - Also add `www.estampingkp.site` (optional but recommended)

---

### B. Add Subdomain (online.estampingkp.site)

1. **Go to Vercel Dashboard:**
   - Select the `estampingkp-admin` project

2. **Add Custom Domain:**
   - Click **Settings** → **Domains**
   - Click **Add Domain**
   - Enter: `online.estampingkp.site`
   - Click **Add**

3. **Vercel will show DNS configuration:**
   ```
   Type: CNAME
   Name: online
   Value: cname.vercel-dns.com
   ```

---

## 🔧 Step 4: Configure DNS in Hostinger

### A. Login to Hostinger

1. Go to: https://hpanel.hostinger.com
2. Login with your Hostinger credentials

### B. Access DNS Settings

1. Click on **Domains** in the sidebar
2. Find and click on `estampingkp.site`
3. Click on **DNS / Name Servers** or **Manage DNS**

### C. Add/Update DNS Records

**Important:** Delete any existing A or CNAME records that conflict with these.

Add these records:

| Type  | Name   | Points to / Value     | TTL  |
|-------|--------|-----------------------|------|
| A     | @      | 76.76.21.21          | 3600 |
| CNAME | www    | cname.vercel-dns.com | 3600 |
| CNAME | online | cname.vercel-dns.com | 3600 |

### D. Save Changes

Click **Save** or **Add Record** for each entry.

---

## ⏰ Step 5: Wait for DNS Propagation

- DNS changes typically take **15-30 minutes** to propagate
- Can take up to **24-48 hours** in rare cases
- Check propagation status: https://www.whatsmydns.net

### How to Check:

1. Visit https://www.whatsmydns.net
2. Enter `estampingkp.site` and select "A"
3. Click **Search**
4. You should see `76.76.21.21` appearing across different servers

Do the same for:
- `online.estampingkp.site` (should show CNAME to Vercel)

---

## ✅ Step 6: Verify Deployment

After DNS propagation completes, test these URLs:

### 1. Main Public Site
- **URL:** https://estampingkp.site
- **Expected:** Stamp verification page
- **Test:** Enter a stamp UID and verify

### 2. Admin Portal
- **URL:** https://online.estampingkp.site
- **Expected:** Admin login page
- **Test:** Login with superadmin credentials

### 3. Backend API (already deployed)
- **URL:** https://stamp-verification-system.onrender.com/api/health
- **Expected:** `{"status":"OK","message":"Server is running"}`

---

## 🔒 SSL Certificates

✅ **Automatic HTTPS**
- Vercel automatically provisions SSL certificates
- Your sites will be served over HTTPS
- Certificates auto-renew
- No configuration needed

---

## 📝 Quick Command Reference

```bash
# Deploy frontend-user
cd frontend-user
vercel --prod

# Deploy frontend-admin  
cd ../frontend-admin
vercel --prod

# Check deployment logs
vercel logs <deployment-url>

# List all deployments
vercel list

# Remove a deployment
vercel remove <deployment-name>
```

---

## 🚨 Troubleshooting

### Issue: "Domain is not verified in Vercel"
**Solution:** 
1. Wait 15-30 minutes for DNS propagation
2. Click "Refresh" button in Vercel domains settings
3. Check DNS records in Hostinger match exactly

### Issue: "This site can't be reached"
**Solution:**
1. Verify DNS records are correct in Hostinger
2. Check DNS propagation at whatsmydns.net
3. Clear browser cache and try incognito mode
4. Wait longer for DNS propagation

### Issue: "404 Page Not Found" on refresh
**Solution:** Already handled by `vercel.json` rewrites configuration

### Issue: "API connection failed" 
**Solution:**
1. Verify backend is running: https://stamp-verification-system.onrender.com/api/health
2. Check CORS settings in backend allow your domains
3. Check browser console for specific error messages

### Issue: Render backend is sleeping
**Solution:**
- Free Render instances sleep after 15 minutes of inactivity
- First request after sleep takes 30-60 seconds to wake up
- Consider upgrading to paid plan for always-on service

---

## 🎯 Final Checklist

Before going live, verify:

- [ ] Frontend-user deployed to Vercel successfully
- [ ] Frontend-admin deployed to Vercel successfully
- [ ] Custom domain `estampingkp.site` added in Vercel
- [ ] Subdomain `online.estampingkp.site` added in Vercel
- [ ] DNS A record for `@` pointing to `76.76.21.21`
- [ ] DNS CNAME for `www` pointing to `cname.vercel-dns.com`
- [ ] DNS CNAME for `online` pointing to `cname.vercel-dns.com`
- [ ] DNS propagation completed (check whatsmydns.net)
- [ ] https://estampingkp.site loads correctly
- [ ] https://online.estampingkp.site loads correctly
- [ ] Can verify stamps on public site
- [ ] Can login to admin portal
- [ ] SSL certificates active (HTTPS working)

---

## 📞 Support Resources

- **Vercel Documentation:** https://vercel.com/docs
- **Vercel Support:** https://vercel.com/support
- **Hostinger DNS Guide:** https://support.hostinger.com/en/articles/1583227-how-to-manage-dns-records
- **DNS Propagation Checker:** https://www.whatsmydns.net

---

## 🎉 Success!

Once everything is verified, your stamp verification system will be live at:

- 🌐 **Public Site:** https://estampingkp.site
- 🔐 **Admin Portal:** https://online.estampingkp.site
- ⚙️ **Backend API:** https://stamp-verification-system.onrender.com

**Features:**
- ✅ Custom domain from Hostinger
- ✅ Subdomain for admin access
- ✅ Automatic HTTPS/SSL
- ✅ Global CDN via Vercel
- ✅ Auto-scaling and high availability

---

## 📈 After Deployment

### Monitor Your Sites:

1. **Vercel Analytics:**
   - Go to each project → Analytics
   - View traffic, performance metrics

2. **Render Dashboard:**
   - Monitor backend API logs
   - Check database connections

### Update Deployments:

When you make changes to code:

```bash
# Frontend-user
cd frontend-user
vercel --prod

# Frontend-admin
cd frontend-admin  
vercel --prod
```

Vercel will automatically build and deploy the new version!

---

**That's it! You're all set! 🚀**
