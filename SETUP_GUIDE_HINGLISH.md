# 🚀 Coding Learning Point - Next.js Setup Guide (Hinglish)

Yeh guide aapko aapke computer par **Next.js (App Router)** project ko setup aur run karne mein madad karegi.

---

## 📌 1. Project Run Karne Ka Asaan Tareeqa

### Step 1: Zip File Extract Karein
Aapko di gayi zip file `codinglearningpoint-nextjs-fullstack.zip` ko extract (unzip) karein.

### Step 2: VS Code / Terminal Mein Open Karein
Folder ko apne code editor (jaise Visual Studio Code) mein open karein:
```bash
cd codinglearningpoint_nextjs
```

### Step 3: Dependencies Install Karein
Apne terminal mein yeh command chalayein:
```bash
npm install
```

### Step 4: Development Server Start Karein
```bash
npm run dev
```
Terminal mein likha aayega:
`> Ready in http://localhost:3000`

Ab apne browser (Chrome ya Brave) mein `http://localhost:3000` kholein. Pura platform chalne lagega!

---

## 🗄️ 2. PostgreSQL Setup

Static study material can be opened without a database. Accounts, saved progress, and instructor tools require PostgreSQL. Set `DATABASE_URL` to your local PostgreSQL database before running these commands.

```bash
# Generate the Prisma Client
npx prisma generate

# Apply the checked-in migrations
npx prisma migrate deploy
```

Create a local learner account through the Register page.

---

## ☁️ 3. Vercel Par Free Mein Deploy Karein

1. Is folder ko **GitHub** par push karein:
   ```bash
   git init
   git add .
   git commit -m "Initial Coding Learning Point Next.js commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/codinglearningpoint-nextjs.git
   git push -u origin main
   ```
2. **[Vercel.com](https://vercel.com)** par jayein aur **Add New Project** select karein.
3. GitHub repo select karein aur **Deploy** button click karein.
4. 1 minute ke andar aapki website poori duniya ke liye live ho jayegi!
