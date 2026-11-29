# 🎁 Gift Tracker

A beautiful, modern web app to organize your holiday gift shopping! Keep track of gifts for friends and family, manage budgets, brainstorm gift ideas, and never lose track of what you've bought.

## ✨ Features

- **📅 Yearly Collections**: Organize gifts by year to see your shopping history
- **👥 Recipient Management**: Keep track of all your gift recipients with custom groups (Kids, Extended Family, etc.)
- **💡 Gift Ideas**: Maintain a running list of gift ideas for each person that carries over year-to-year
- **✅ Gift Lists**: Track what you've bought, mark items as completed, and add prices to stay on budget
- **💰 Budget Tracking**: See total spending per recipient and per year at a glance
- **📝 Notes**: Add personal notes for each recipient to remember important details
- **🎨 Beautiful UI**: Clean, modern interface with a festive touch
- **🖱️ Drag & Drop**: Easily move gift ideas into your active gift list

## 🚀 Getting Started

### Prerequisites

- Node.js v24.13.0 (or use `nvm` to switch: `nvm use`)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/gift-tracker.git
cd gift-tracker
```

2. **Install dependencies**
```bash
npm install
```

3. **Create your environment file**

Create a `.env` file in the project root:
```bash
echo 'DATABASE_URL="file:./dev.db"' > .env
```

Or manually create `.env` with this content:
```
DATABASE_URL="file:./dev.db"
GIFT_TRACKER_PASSWORD="choose-a-long-password"
```

The app is password-protected: every page asks for `GIFT_TRACKER_PASSWORD` (any username works). If it isn't set, the app refuses all requests.

4. **Set up the database**
```bash
# Generate Prisma Client
npx prisma generate

# Run migrations to create the database
npx prisma migrate deploy
```

5. **Run the development server**
```bash
npm run dev
```

6. **Open your browser**

Visit [http://localhost:3000](http://localhost:3000) and start tracking gifts! 🎉

### First Time Setup

1. Click on **Admin** in the navigation
2. Add your first year (e.g., "2026")
3. Add recipients and assign them to groups
4. Start adding gift ideas and gifts!

## 🛠️ Tech Stack

- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **Tailwind CSS 4** - Styling
- **Prisma 6** - Database ORM
- **SQLite** - Lightweight database (perfect for local use)

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run start:home` - Build and serve to other devices on your home network
- `npm run backup` - Back up the database to `backups/`
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## 🏠 Sharing on your home Wi-Fi

1. Make sure `GIFT_TRACKER_PASSWORD` is set in `.env`
2. Run `npm run start:home` (allow incoming connections for `node` if macOS asks)
3. On another device on the same Wi-Fi, open `http://<your-mac-name>.local:3000`
   (find the name with `scutil --get LocalHostName`) and enter the password

The app is only reachable while this computer is awake and the command is running.

## 💾 Backups

While the app is running it backs up the database automatically: on startup (if the last backup is over a day old) and then daily. Backups go to `backups/` (gitignored) and the newest 30 are kept. Run `npm run backup` to make one any time.

To restore, stop the app and copy a backup over the database:
```bash
cp backups/gift-tracker-YYYY-MM-DD_HHMMSS.db prisma/dev.db
```

## 🔒 Privacy

Your gift data is stored locally in a SQLite database (`prisma/dev.db`) that is **not** committed to git. Your personal shopping lists stay private on your machine!

## 💡 Tips

- Use the **Gift Ideas** section to keep a running wishlist for each person throughout the year
- Drag and drop items from Gift Ideas into your Gift List when you're ready to buy
- Set a group for each recipient to organize your dashboard
- Use the recipient overview page to see someone's gift history across all years

## 🎨 Customization

The app uses a modern green/indigo color scheme that you can customize in `styles/globals.css` under the `@theme` directive.

---

Made with ❤️ for staying organized during the holidays!
