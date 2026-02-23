# My Portfolio

A stunning personal portfolio website featuring:
- 🌊 Water drop intro animation with Three.js
- 🎨 Glassmorphic UI design
- 📹 Scroll-triggered video showcases
- ⚡ Smooth animations with Framer Motion
- 📱 Fully responsive
- 🎛️ Built-in CMS for easy content management

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Access the portfolio**
   - Portfolio: `http://localhost:5173`
   - Admin Panel: `http://localhost:5173/admin` (Password: [Found in your `.env` file])

## Features

### Water Drop Intro
Beautiful Three.js water ripple effect that transitions into your portfolio

### Content Management System
Access `/admin` to manage all your content without touching code:
- Personal information
- Achievements
- Projects  
- Work videos

### Scroll Animations
Videos play automatically as you scroll through your work showcase

## Adding Your Content

### Option 1: Use the Admin Panel (Recommended)
1. Go to `http://localhost:5173/admin`
2. Login with the password defined in your `.env` file
3. Edit your information in each tab
4. Save and export your data

### Option 2: Edit JSON Files Directly
Edit these files in `src/data/`:
- `portfolio.json` - Personal info
- `achievements.json` - Your achievements
- `projects.json` - Your projects
- `videos.json` - Work showcase videos

### Adding Media Files
1. Place your files in `public/uploads/`:
   - `photo.jpg` - Your profile photo
   - `project1.jpg`, `project2.jpg` - Project thumbnails
   - `demo1.mp4`, `demo2.mp4` - Work videos
2. Reference them in the admin panel or JSON files as `/uploads/filename.ext`

## Project Structure

```
my-portfolio/
├── public/
│   └── uploads/          # Your photos and videos go here
├── src/
│   ├── admin/           # Admin panel components
│   ├── components/      # Portfolio components
│   ├── data/            # JSON data files
│   ├── shaders/         # Three.js shaders
│   ├── App.jsx          # Main app with routing
│   └── index.css        # Global styles
└── .env                 # Admin password (don't commit!)
```

## Customization

### Change Admin Password
Edit `.env` file:
```
VITE_ADMIN_PASSWORD=your_new_password
```

### Theme Colors
Edit CSS variables in `src/index.css`:
```css
:root {
  --color-primary: hsl(260, 100%, 65%);
  --color-secondary: hsl(200, 100%, 60%);
  --color-accent: hsl(320, 95%, 65%);
}
```

## Build for Production

```bash
npm run build
```

Deploy the `dist/` folder to any static hosting service (Vercel, Netlify, GitHub Pages, etc.)

## Tech Stack

- **React** - UI framework
- **Three.js** - 3D graphics and water effects
- **React Three Fiber** - React renderer for Three.js
- **Framer Motion** - Smooth animations
- **GSAP** - Advanced animations
- **React Router** - Navigation
- **Vite** - Build tool

## Tips

- Use high-quality images (1920x1080 or higher)
- Keep videos under 50MB for best performance
- Use MP4 format for videos
- Optimize images before uploading

## Support

For issues or questions, refer to the documentation for each library used in this project.

Enjoy your stunning portfolio! 🚀
